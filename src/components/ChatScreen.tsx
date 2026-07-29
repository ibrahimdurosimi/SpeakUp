import { Mic, Paperclip, Send, Square, Image as ImageIcon, Volume2, Shield, ArrowLeft, MessageSquare, Video } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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

export default function ChatScreen({ languageId, onFinish, onBack }: { languageId: string, onFinish: (state: any, caseCode: string) => void, onBack: () => void }) {
  const welcomeMessage = translations[languageId as keyof typeof translations] || translations['en'];
  const [messages, setMessages] = useState<Message[]>([{ id: 1, text: welcomeMessage, sender: 'assistant', type: 'text' }]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [reportState, setReportState] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [chatMode, setChatMode] = useState<'collecting' | 'fixing'>('collecting');
  const [recordingTime, setRecordingTime] = useState(0);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const generalInputRef = useRef<HTMLInputElement>(null);
  
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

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
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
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
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`max-w-[85%] rounded-[1.25rem] px-5 py-4 shadow-warm text-[18px] leading-relaxed flex flex-col gap-2 relative z-10 ${
          m.sender === 'assistant'
            ? 'bg-white text-brand-text-heading self-start rounded-tl-sm'
            : 'bg-brand-primary text-white self-end rounded-tr-sm'
        }`}
      >
        {m.mediaUrl && (
          <img src={m.mediaUrl} alt="Upload" className="w-full rounded-xl object-cover max-h-48 bg-brand-primary" />
        )}
        
        <div className="flex items-start gap-2">
          {m.type === 'audio' && <Volume2 size={20} className="shrink-0 mt-0.5 opacity-80" />}
          {m.type === 'image' && !m.mediaUrl && <ImageIcon size={20} className="shrink-0 mt-0.5 opacity-80" />}
          <div className="flex-1 whitespace-pre-wrap font-sans">
            {showOriginal && m.originalTranscript ? m.originalTranscript : m.text}
          </div>
        </div>
        
        {m.type === 'audio' && m.originalTranscript && (
          <button 
            onClick={() => setShowOriginal(!showOriginal)}
            className="text-sm font-medium opacity-80 hover:opacity-100 self-start mt-1 underline underline-offset-2"
          >
            {showOriginal ? 'Hide original' : 'Hear original'}
          </button>
        )}

        {m.type === 'summary' && !m.summaryResolved && (
          <div className="mt-3 flex flex-col gap-2 border-t border-brand-bg pt-4">
            <button 
              onClick={() => handleConfirmSummary(m.id)}
              className="bg-brand-primary text-white py-2.5 px-4 rounded-xl font-medium shadow-warm hover:shadow-warm-lg transition-all"
            >
              Yes, that's right
            </button>
            <button 
              onClick={() => handleRejectSummary(m.id)}
              className="bg-brand-bg text-brand-text-heading py-2.5 px-4 rounded-xl font-medium transition-colors hover:bg-white"
            >
              No, let me fix something
            </button>
          </div>
        )}
      </motion.div>
    );
  };

  const InputPicker = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="grid grid-cols-2 gap-3 mt-2 mb-4 relative z-10 w-full max-w-[85%] self-start"
    >
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleStartRecording} className="bg-white p-4 rounded-2xl shadow-warm flex flex-col items-center justify-center gap-2 text-brand-text-heading font-sans font-medium hover:shadow-warm-lg">
        <Mic size={28} className="text-brand-primary" /> Voice
      </motion.button>
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => document.getElementById('chat-text-input')?.focus()} className="bg-white p-4 rounded-2xl shadow-warm flex flex-col items-center justify-center gap-2 text-brand-text-heading font-sans font-medium hover:shadow-warm-lg">
        <MessageSquare size={28} className="text-brand-primary" /> Text
      </motion.button>
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => photoInputRef.current?.click()} className="bg-white p-4 rounded-2xl shadow-warm flex flex-col items-center justify-center gap-2 text-brand-text-heading font-sans font-medium hover:shadow-warm-lg">
        <ImageIcon size={28} className="text-brand-primary" /> Photo
      </motion.button>
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => videoInputRef.current?.click()} className="bg-white p-4 rounded-2xl shadow-warm flex flex-col items-center justify-center gap-2 text-brand-text-heading font-sans font-medium hover:shadow-warm-lg">
        <Video size={28} className="text-brand-primary" /> Video
      </motion.button>
    </motion.div>
  );

  return (
    <div className="h-full flex flex-col bg-brand-bg bg-noise">
      {/* Header */}
      <div className="bg-white px-4 py-4 shadow-warm flex items-center z-20 relative">
        <button onClick={onBack} className="p-2 mr-2 -ml-1 text-brand-text-body hover:bg-brand-bg rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div className="w-10 h-10 rounded-full bg-brand-bg flex items-center justify-center mr-3 shadow-inner">
          <Shield size={20} className="text-brand-primary" />
        </div>
        <div>
          <h2 className="font-serif font-bold text-brand-text-heading text-[19px] leading-tight tracking-tight">SpeakUp</h2>
          <p className="text-[14px] text-brand-text-body font-sans">Confidential support</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-6 relative z-10">
        <AnimatePresence>
          {messages.map((m) => <MessageBubble key={m.id} m={m} />)}
          
          {messages.length === 1 && !isTyping && chatMode === 'collecting' && <InputPicker />}
          
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white text-brand-text-body self-start rounded-[1.25rem] rounded-tl-sm shadow-warm px-5 py-4 relative z-10"
            >
              <div className="flex gap-1.5 items-center h-5">
                <div className="w-2.5 h-2.5 rounded-full bg-brand-text-body/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2.5 h-2.5 rounded-full bg-brand-text-body/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2.5 h-2.5 rounded-full bg-brand-text-body/40 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Fixed Actions and Input Bar */}
      <div className="bg-white shadow-[0_-4px_14px_rgba(60,45,30,0.08)] relative z-20">
        <div className="px-4 py-3 flex justify-center bg-brand-bg/30">
          <button 
            onClick={() => handleThatsEverything(reportState)}
            className="text-[16px] text-brand-primary font-bold font-sans bg-white px-6 py-2.5 rounded-full border-2 border-brand-primary shadow-sm hover:shadow-warm transition-all"
            disabled={isTyping || isRecording}
          >
            I'm done, that's everything
          </button>
        </div>
        
        <div className="px-4 pb-5">
          <div className="flex items-center gap-2 bg-brand-bg rounded-full px-2 py-2 shadow-inner">
            <input type="file" accept="image/*" className="hidden" ref={photoInputRef} onChange={handleFileUpload} />
            <input type="file" accept="video/*" className="hidden" ref={videoInputRef} onChange={handleFileUpload} />
            <input type="file" accept="image/*,video/*" className="hidden" ref={generalInputRef} onChange={handleFileUpload} />
            
            <button 
              onClick={() => generalInputRef.current?.click()}
              className="text-brand-text-body hover:text-brand-text-heading p-2 rounded-full transition-colors"
            >
              <Paperclip size={24} />
            </button>
            
            {isRecording ? (
              <div className="flex-1 flex items-center justify-center gap-3 bg-white/50 rounded-full py-2 mx-1">
                <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.6)]" />
                <span className="font-mono text-brand-text-heading font-medium text-[17px]">
                  {Math.floor(recordingTime / 60).toString().padStart(2, '0')}:{ (recordingTime % 60).toString().padStart(2, '0') }
                </span>
              </div>
            ) : (
              <input
                id="chat-text-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                placeholder="Type here..."
                className="flex-1 bg-transparent border-none outline-none text-brand-text-heading placeholder-brand-text-body/60 px-2 text-[17px] font-sans"
              />
            )}
            
            {input.trim() ? (
              <button
                onClick={handleSendText}
                className="bg-brand-primary text-white p-2.5 rounded-full hover:shadow-warm transition-all"
              >
                <Send size={22} />
              </button>
            ) : isRecording ? (
              <button 
                onClick={handleStopRecording}
                className="bg-red-700 text-white p-2.5 rounded-full hover:shadow-warm transition-all shadow-sm animate-pulse"
              >
                <Square size={22} fill="currentColor" />
              </button>
            ) : (
              <button 
                onClick={handleStartRecording}
                className="bg-brand-primary text-white p-2.5 rounded-full hover:shadow-warm transition-all shadow-sm"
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
