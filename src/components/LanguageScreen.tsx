import { motion } from 'motion/react';
import { Volume2, Mic, CheckCircle, MessageSquare } from 'lucide-react';
import React, { useState } from 'react';
import { languages } from '../data';

export default function LanguageScreen({ onSelect }: { onSelect: (id: string) => void }) {
  const [selecting, setSelecting] = useState<string | null>(null);
  const [pulsingAudio, setPulsingAudio] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    if (selecting) return;
    setSelecting(id);
    setTimeout(() => onSelect(id), 1200);
  };

  const handleAudioClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setPulsingAudio(id);
    setTimeout(() => setPulsingAudio(null), 1000);
  };

  return (
    <div className="h-full flex flex-col p-5 pb-8 bg-slate-50 overflow-y-auto">
      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-teal-100 p-4 rounded-full text-teal-600 mb-4 shadow-sm">
            <MessageSquare size={36} className="fill-teal-100" />
          </div>
          <h1 className="text-[28px] font-semibold text-slate-800 text-center leading-tight">
            Choose how<br />you speak
          </h1>
        </div>

        <button
          onClick={() => handleSelect('voice_only')}
          className="w-full bg-teal-600 text-white rounded-2xl min-h-[88px] p-4 flex flex-col items-center justify-center gap-2 mb-6 shadow-md relative overflow-hidden transition-transform active:scale-95"
        >
          {selecting === 'voice_only' ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <CheckCircle size={36} />
            </motion.div>
          ) : (
            <>
              <Mic size={32} />
              <span className="font-medium text-[19px]">Just speak, I'll listen</span>
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-3">
          {languages.map(lang => (
            <button
              key={lang.id}
              onClick={() => handleSelect(lang.id)}
              className={`relative p-4 min-h-[96px] rounded-2xl flex flex-col justify-between text-left transition-all active:scale-95 ${
                selecting === lang.id
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-white text-slate-700 shadow-sm border border-slate-100'
              } ${lang.id === 'ar' ? 'col-span-2 flex-row items-center min-h-[80px]' : ''}`}
            >
              {selecting === lang.id ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <CheckCircle size={32} />
                  </motion.div>
                </div>
              ) : (
                <>
                  <span className="font-semibold text-[17px]">{lang.name}</span>
                  <div
                    className={`self-end p-3 -m-3 rounded-full ${lang.id === 'ar' ? 'self-auto' : ''}`}
                    onClick={(e) => handleAudioClick(e, lang.id)}
                  >
                    <motion.div
                      animate={pulsingAudio === lang.id ? { scale: [1, 1.3, 1] } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      <Volume2 size={24} className={pulsingAudio === lang.id ? 'text-teal-500' : 'text-slate-300'} />
                    </motion.div>
                  </div>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
