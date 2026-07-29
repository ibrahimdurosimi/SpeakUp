import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LandingPage from './components/LandingPage';
import ChatScreen from './components/ChatScreen';
import ConfirmationScreen from './components/ConfirmationScreen';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'chat' | 'confirmation'>('landing');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [submittedReports, setSubmittedReports] = useState<any[]>([]);
  const [caseCode, setCaseCode] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/admin') {
      setIsAdmin(true);
    }
  }, []);

  if (isAdmin) {
    return <AdminDashboard />;
  }

  const handleStartReport = (langId: string) => {
    setSelectedLanguage(langId);
    setScreen('chat');
  };

  const handleFinish = (finalState: any, code: string) => {
    setSubmittedReports(prev => [...prev, { ...finalState, caseCode: code }]);
    console.log("All Submitted Reports:", [...submittedReports, { ...finalState, caseCode: code }]);
    setCaseCode(code);
    setScreen('confirmation');
  };

  if (screen === 'landing') {
    return <LandingPage onStart={handleStartReport} />;
  }

  return (
    <div className="fixed inset-0 bg-stone-900 flex justify-center">
      <div className="w-full max-w-md bg-brand-bg h-full relative shadow-2xl overflow-hidden">
        <AnimatePresence mode="wait">
          {screen === 'chat' ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <ChatScreen languageId={selectedLanguage} onFinish={handleFinish} onBack={() => setScreen('landing')} />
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
