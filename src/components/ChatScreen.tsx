import { Mic, Paperclip, Send, Square, Image as ImageIcon, Volume2 } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { translations } from '../data';

type Message = {
  id: number;
  text: string;
  sender: 'user' | 'assistant';
  type?: 'text' | 'audio' | 'image' | 'summary';
  originalTranscript?: string;
  mediaUrl?: string;
  summaryData?: any;
  summaryResolved?: boolean;
};

export default function ChatScreen({ languageId, onFinish }: { languageId: string, onFinish: (state: any, caseCode: string) => void }) {
  const welcomeMessage = translations[languageId as keyof typeof translations] || translations['en'];
  const [messages, setMessages] = useState<Message[]>([{ id: 1, text: welcomeMessage, sender: 'assistant', type: 'text' }]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [reportState, setReportState] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [chatMode, setChatMode] = useState<'collecting' | 'fixing'>('collecting');
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const extractState = async (updatedMessages: Message[]) => {
    try {
      const res = await fetch('/api/extract-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: updatedMessages, currentState: reportState })
      });
      const data = await res.json();
      if (!data.error) {
        setReportState(data);
        console.log("Updated Report State:", data);
        return data;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  };

  const getAssistantReply = async (updatedMessages: Message[]) => {
    if (chatMode === 'fixing') return;
    setIsTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: updatedMessages })
      });
      const data = await res.json();
      if (data.text) {
        const newMsg: Message = { id: Date.now(), text: data.text, sender: 'assistant', type: 'text' };
        const newConvo = [...updatedMessages, newMsg];
        setMessages(newConvo);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleThatsEverything = async (stateToUse = reportState) => {
    setIsTyping(true);
    try {
      const res = await fetch('/api/summarize-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentState: stateToUse })
      });
      const data = await res.json();
      if (data.reporter_facing_summary) {
        const newMsg: Message = {
          id: Date.now(),
          text: data.reporter_facing_summary,
          sender: 'assistant',
          type: 'summary',
          summaryData: data
        };
        setMessages(prev => [...prev, newMsg]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const processUserAction = async (newConvo: Message[]) => {
    if (chatMode === 'fixing') {
      setIsTyping(true);
      const newState = await extractState(newConvo);
      if (newState) {
        await handleThatsEverything(newState);
        setChatMode('collecting');
      }
      setIsTyping(false);
    } else {
      extractState(newConvo); // run in background
      await getAssistantReply(newConvo);
    }
  };

  const handleSendText = async () => {
    if (!input.trim()) return;
    const newMsg: Message = { id: Date.now(), text: input, sender: 'user', type: 'text' };
    const newConvo = [...messages, newMsg];
    setMessages(newConvo);
    setInput('');
    await processUserAction(newConvo);
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('audio', audioBlob, 'audio.webm');
        
        // Show temporary message
        const tempId = Date.now();
        setMessages(prev => [...prev, { id: tempId, text: 'Processing audio...', sender: 'user', type: 'audio' }]);
        
        try {
          const res = await fetch('/api/transcribe', { method: 'POST', body: formData });
          const data = await res.json();
          if (data.transcript_translated) {
            const finalMsg: Message = { 
              id: Date.now(), 
              text: data.transcript_translated, 
              sender: 'user', 
              type: 'audio',
              originalTranscript: data.transcript_original 
            };
            setMessages(prev => {
              const updated = prev.filter(m => m.id !== tempId);
              return [...updated, finalMsg];
            });
            const currentMessages = messagesRef.current.filter(m => m.id !== tempId);
            await processUserAction([...currentMessages, finalMsg]);
          } else {
             setMessages(prev => prev.filter(m => m.id !== tempId));
          }
        } catch (err) {
          console.error(err);
          setMessages(prev => prev.filter(m => m.id !== tempId));
        }
        
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('media', file);
    
    const mediaUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video');

    const tempId = Date.now();
    setMessages(prev => [...prev, { id: tempId, text: 'Analyzing media...', sender: 'user', type: 'image', mediaUrl }]);

    try {
      const res = await fetch('/api/analyze-media', { method: 'POST', body: formData });
      const data = await res.json();
      
      if (data.description) {
        const finalMsg: Message = {
          id: Date.now(),
          text: data.description,
          sender: 'user',
          type: 'image',
          mediaUrl
        };
        setMessages(prev => {
          const updated = prev.filter(m => m.id !== tempId);
          return [...updated, finalMsg];
        });
        const currentMessages = messagesRef.current.filter(m => m.id !== tempId);
        await processUserAction([...currentMessages, finalMsg]);
      } else {
         setMessages(prev => prev.filter(m => m.id !== tempId));
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.filter(m => m.id !== tempId));
    }
  };

  const handleConfirmSummary = (msgId: number) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, summaryResolved: true } : m));
    const caseCode = `SPK-${Math.floor(1000 + Math.random() * 9000)}`;
    onFinish(reportState, caseCode);
  };

  const handleRejectSummary = (msgId: number) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, summaryResolved: true } : m));
    setMessages(prev => [...prev, {
      id: Date.now(),
      text: "What needs to be corrected?",
      sender: 'assistant',
      type: 'text'
    }]);
    setChatMode('fixing');
  };

  const MessageBubble: React.FC<{ m: Message }> = ({ m }) => {
    const [showOriginal, setShowOriginal] = useState(false);
    
    return (
      <div className={`max-w-[85%] rounded-3xl px-5 py-3.5 shadow-sm text-[16px] leading-relaxed flex flex-col gap-2 ${
        m.sender === 'assistant'
          ? 'bg-white text-slate-700 self-start rounded-tl-sm border border-slate-100'
          : 'bg-teal-600 text-white self-end rounded-tr-sm'
      }`}>
        {m.mediaUrl && (
          <img src={m.mediaUrl} alt="Upload" className="w-full rounded-xl object-cover max-h-48 bg-teal-700" />
        )}
        
        <div className="flex items-start gap-2">
          {m.type === 'audio' && <Volume2 size={20} className="shrink-0 mt-0.5 opacity-80" />}
          {m.type === 'image' && !m.mediaUrl && <ImageIcon size={20} className="shrink-0 mt-0.5 opacity-80" />}
          <div className="flex-1 whitespace-pre-wrap">
            {showOriginal && m.originalTranscript ? m.originalTranscript : m.text}
          </div>
        </div>
        
        {m.type === 'audio' && m.originalTranscript && (
          <button 
            onClick={() => setShowOriginal(!showOriginal)}
            className="text-xs font-medium opacity-80 hover:opacity-100 self-start mt-1 underline underline-offset-2"
          >
            {showOriginal ? 'Hide original' : 'Hear original'}
          </button>
        )}

        {m.type === 'summary' && !m.summaryResolved && (
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <button 
              onClick={() => handleConfirmSummary(m.id)}
              className="bg-teal-700 text-white py-2.5 px-4 rounded-xl font-medium shadow-sm hover:bg-teal-800 transition-colors"
            >
              Yes, that's right
            </button>
            <button 
              onClick={() => handleRejectSummary(m.id)}
              className="bg-slate-50 text-slate-700 py-2.5 px-4 rounded-xl font-medium border border-slate-200 hover:bg-slate-100 transition-colors"
            >
              No, let me fix something
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-slate-200 flex items-center shadow-sm z-10">
        <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center mr-3">
          <span className="text-teal-700 font-bold text-lg">S</span>
        </div>
        <div>
          <h2 className="font-semibold text-slate-800 leading-tight">SpeakUp Support</h2>
          <p className="text-xs text-teal-600 font-medium">Confidential & Secure</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-6">
        {messages.map((m) => <MessageBubble key={m.id} m={m} />)}
        
        {isTyping && (
          <div className="bg-white text-slate-400 self-start rounded-3xl rounded-tl-sm border border-slate-100 px-5 py-3.5 shadow-sm">
            <div className="flex gap-1.5 items-center h-4">
              <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Fixed Actions and Input Bar */}
      <div className="bg-white border-t border-slate-200 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <div className="px-4 py-3 flex justify-center bg-slate-50/50">
          <button 
            onClick={() => handleThatsEverything(reportState)}
            className="text-[14px] text-teal-700 font-medium bg-teal-50 px-5 py-2 rounded-full border border-teal-100 shadow-sm hover:bg-teal-100 transition-colors"
            disabled={isTyping || isRecording}
          >
            I'm done, that's everything
          </button>
        </div>
        
        <div className="px-4 pb-5">
          <div className="flex items-center gap-2 bg-slate-100 rounded-full px-2 py-2">
            <input 
              type="file" 
              accept="image/*,video/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="text-slate-400 hover:text-slate-600 p-2 rounded-full transition-colors"
            >
              <Paperclip size={24} />
            </button>
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
              placeholder="Type here..."
              className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 px-2 text-[16px]"
              disabled={isRecording}
            />
            
            {input.trim() ? (
              <button
                onClick={handleSendText}
                className="bg-teal-600 text-white p-2.5 rounded-full hover:bg-teal-700 transition-colors"
              >
                <Send size={22} />
              </button>
            ) : isRecording ? (
              <button 
                onClick={handleStopRecording}
                className="bg-red-500 text-white p-2.5 rounded-full hover:bg-red-600 transition-colors shadow-sm animate-pulse"
              >
                <Square size={22} fill="currentColor" />
              </button>
            ) : (
              <button 
                onClick={handleStartRecording}
                className="bg-teal-600 text-white p-2.5 rounded-full hover:bg-teal-700 transition-colors shadow-sm"
              >
                <Mic size={22} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
