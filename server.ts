import express from "express";
import path from "path";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";

const upload = multer({ storage: multer.memoryStorage() });

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  const SYSTEM_INSTRUCTION = `You are an intake assistant for a confidential whistleblowing platform. Never ask for the reporter's name or employee ID. Keep responses short, plain, and warm. Ask only one question at a time, prioritizing: what happened, when, where, who was involved (roles, not names). If nothing important is missing, don't ask another question yet — just acknowledge.`;

  // Process text and get assistant reply
  app.post("/api/chat", async (req, res) => {
    try {
      const { conversation } = req.body;
      
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      // We replay the conversation to the chat instance to maintain history context if we want,
      // but the API supports passing `contents` to generateContent. We can just use generateContent with history.
      const contents = conversation.map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Transcribe voice note
  app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No audio file provided" });

      const base64Audio = req.file.buffer.toString("base64");
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: base64Audio,
                  mimeType: req.file.mimetype,
                },
              },
              {
                text: "Transcribe this audio in its original language, then translate to English. Return JSON: {original_language, transcript_original, transcript_translated, confidence}.",
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              original_language: { type: Type.STRING },
              transcript_original: { type: Type.STRING },
              transcript_translated: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
            },
            required: ["original_language", "transcript_original", "transcript_translated"],
          },
        },
      });

      const jsonStr = response.text || "{}";
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Analyze media
  app.post("/api/analyze-media", upload.single("media"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No media file provided" });

      const base64Media = req.file.buffer.toString("base64");
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: base64Media,
                  mimeType: req.file.mimetype,
                },
              },
              {
                text: "Describe factually what is visible in this image/video as it relates to a workplace incident. Do not speculate about people's identity or intent. Note if it looks like documentary evidence.",
              },
            ],
          },
        ],
      });

      res.json({ description: response.text });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Extract structured state
  app.post("/api/extract-state", async (req, res) => {
    try {
      const { conversation, currentState } = req.body;
      
      const contents = [
        {
          role: "user",
          parts: [{ text: `Based on this conversation, extract the details of the incident.
Current state: ${JSON.stringify(currentState)}
Update the state with any new information found in the conversation.
Conversation: ${JSON.stringify(conversation)}` }]
        }
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              what: { type: Type.STRING, description: "What happened" },
              when: { type: Type.STRING, description: "When it happened" },
              where: { type: Type.STRING, description: "Where it happened" },
              who_involved: { type: Type.STRING, description: "Who was involved (roles, not names)" },
              artifacts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, description: "Type of artifact, e.g. audio, image, video" },
                    content: { type: Type.STRING, description: "Transcript or description" }
                  }
                }
              }
            }
          }
        }
      });

      const jsonStr = response.text || "{}";
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Summarize report
  app.post("/api/summarize-report", async (req, res) => {
    try {
      const { currentState } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              {
                text: `Summarize this report into a plain-language paragraph under 100 words, for the reporter to confirm, in simple non-legal language. Also produce a structured version with fields: what, when, where, who_involved, category (harassment, fraud, safety, discrimination, corruption, other), and severity_flag (low, medium, high, urgent). Return as JSON with reporter_facing_summary and case_file_summary.
Report State: ${JSON.stringify(currentState)}`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reporter_facing_summary: { type: Type.STRING },
              case_file_summary: {
                type: Type.OBJECT,
                properties: {
                  what: { type: Type.STRING },
                  when: { type: Type.STRING },
                  where: { type: Type.STRING },
                  who_involved: { type: Type.STRING },
                  category: { type: Type.STRING },
                  severity_flag: { type: Type.STRING },
                }
              }
            }
          }
        },
      });

      const jsonStr = response.text || "{}";
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
