import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LanguageScreen from './components/LanguageScreen';
import ChatScreen from './components/ChatScreen';
import ConfirmationScreen from './components/ConfirmationScreen';

export default function App() {
  const [screen, setScreen] = useState<'language' | 'chat' | 'confirmation'>('language');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [submittedReports, setSubmittedReports] = useState<any[]>([]);
  const [caseCode, setCaseCode] = useState<string>('');

  const handleSelectLanguage = (langId: string) => {
    setSelectedLanguage(langId);
    setScreen('chat');
  };

  const handleFinish = (finalState: any, code: string) => {
    setSubmittedReports(prev => [...prev, { ...finalState, caseCode: code }]);
    console.log("All Submitted Reports:", [...submittedReports, { ...finalState, caseCode: code }]);
    setCaseCode(code);
    setScreen('confirmation');
  };

  return (
    <div className="fixed inset-0 bg-slate-900 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 h-full relative shadow-2xl overflow-hidden">
        <AnimatePresence mode="wait">
          {screen === 'language' ? (
            <motion.div
              key="language"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <LanguageScreen onSelect={handleSelectLanguage} />
            </motion.div>
          ) : screen === 'chat' ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <ChatScreen languageId={selectedLanguage} onFinish={handleFinish} />
            </motion.div>
          ) : (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <ConfirmationScreen caseCode={caseCode} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
