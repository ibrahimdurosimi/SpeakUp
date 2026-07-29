import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Globe, MessageSquare, Mic, Lock, ArrowRight, CheckCircle, ChevronDown } from 'lucide-react';
import { languages } from '../data';

const landingTranslations: Record<string, any> = {
  en: {
    heroTitle: "Speak Up. Safely. Anonymously.",
    heroSub: "Whatever happened, you deserve to be heard. Report safely, in your own language, and know your identity is protected — always.",
    startBtn: "Start a Report",
    reassuranceText: "Every report is reviewed by a real person — not just AI.",
    howItWorks: "How it works",
    step1Title: "Choose your medium",
    step1Desc: "Type a message, record a voice note, or upload photos and videos. Use whatever is easiest for you.",
    step2Title: "Speak your language",
    step2Desc: "Our AI automatically translates your report so investigators can understand you perfectly, no matter what language you use.",
    step3Title: "100% Anonymous",
    step3Desc: "We do not track your IP address or device. Your identity remains completely hidden unless you choose to share it.",
    step4Title: "Follow up securely",
    step4Desc: "You will receive a unique, secret Case Code. Use it to check for updates or reply to investigator questions.",
    whatHappensTitle: "What Happens After You Report",
    process1: "Your report arrives, instantly encrypted",
    process2: "A real compliance officer reviews it within 24-48 hours",
    process3: "You'll get updates using your anonymous case code",
    process4: "Your identity stays protected, always",
    faqTitle: "Frequently Asked Questions",
    faq1Q: "Is this really anonymous?",
    faq1A: "Yes. We do not track your IP address, device information, or location. Your identity is completely hidden from your employer unless you explicitly choose to provide it in your report.",
    faq2Q: "Who will read my report?",
    faq2A: "Your report is securely routed only to designated investigators. Our AI helps translate and summarize the report, but humans review the final details.",
    faq3Q: "What if I don't speak English?",
    faq3A: "SpeakUp supports multiple languages. You can write or speak in your native language, and our system will automatically translate it for the investigators.",
    faq4Q: "How do I know if action was taken?",
    faq4A: "After submitting your report, you will receive a unique Case Code. You can use this code to log back in, check the status of your case, and securely message investigators.",
  },
  fr: {
    heroTitle: "Exprimez-vous. En toute sécurité. Anonymement.",
    heroSub: "Un canal sécurisé pour signaler les problèmes au travail dans votre propre langue. Nous sommes là pour vous écouter.",
    startBtn: "Commencer un signalement",
    howItWorks: "Comment ça marche",
    step1Title: "Choisissez votre support",
    step1Desc: "Tapez un message, enregistrez une note vocale, ou téléchargez des photos et vidéos.",
    step2Title: "Parlez votre langue",
    step2Desc: "Notre IA traduit automatiquement votre signalement pour que les enquêteurs vous comprennent parfaitement.",
    step3Title: "100% Anonyme",
    step3Desc: "Nous ne traçons pas votre adresse IP. Votre identité reste totalement cachée.",
    step4Title: "Suivi sécurisé",
    step4Desc: "Vous recevrez un Code de Dossier secret unique pour vérifier les mises à jour ou répondre aux questions.",
    whatHappensTitle: "What Happens After You Report",
    process1: "Your report arrives, instantly encrypted",
    process2: "A real compliance officer reviews it within 24-48 hours",
    process3: "You'll get updates using your anonymous case code",
    process4: "Your identity stays protected, always",
    faqTitle: "Foire Aux Questions",
    faq1Q: "Est-ce vraiment anonyme ?",
    faq1A: "Oui. Nous ne suivons pas votre adresse IP, les informations de votre appareil ou votre emplacement.",
    faq2Q: "Qui lira mon signalement ?",
    faq2A: "Votre signalement est transmis en toute sécurité uniquement aux enquêteurs désignés.",
    faq3Q: "Et si je ne parle pas anglais ?",
    faq3A: "Vous pouvez écrire ou parler dans votre langue maternelle, notre système la traduira automatiquement.",
    faq4Q: "Comment savoir si des mesures ont été prises ?",
    faq4A: "Vous recevrez un code de dossier unique pour vérifier l'état de votre dossier et envoyer des messages aux enquêteurs.",
  },
  pt: {
    heroTitle: "Fale. Com segurança. Anonimamente.",
    heroSub: "Um canal seguro para relatar preocupações no local de trabalho no seu próprio idioma. Estamos aqui para ouvir.",
    startBtn: "Iniciar um Relato",
    howItWorks: "Como funciona",
    step1Title: "Escolha seu meio",
    step1Desc: "Digite uma mensagem, grave uma nota de voz ou envie fotos e vídeos.",
    step2Title: "Fale seu idioma",
    step2Desc: "Nossa IA traduz automaticamente seu relato para que os investigadores possam entendê-lo perfeitamente.",
    step3Title: "100% Anônimo",
    step3Desc: "Não rastreamos seu endereço IP. Sua identidade permanece completamente oculta.",
    step4Title: "Acompanhamento seguro",
    step4Desc: "Você receberá um Código de Caso secreto para verificar atualizações ou responder a perguntas.",
    whatHappensTitle: "What Happens After You Report",
    process1: "Your report arrives, instantly encrypted",
    process2: "A real compliance officer reviews it within 24-48 hours",
    process3: "You'll get updates using your anonymous case code",
    process4: "Your identity stays protected, always",
    faqTitle: "Perguntas Frequentes",
    faq1Q: "Isso é realmente anônimo?",
    faq1A: "Sim. Não rastreamos seu endereço IP, informações do dispositivo ou localização.",
    faq2Q: "Quem lerá meu relato?",
    faq2A: "Seu relato é encaminhado com segurança apenas para investigadores designados.",
    faq3Q: "E se eu não falar inglês?",
    faq3A: "Você pode escrever ou falar em sua língua nativa, nosso sistema o traduzirá automaticamente.",
    faq4Q: "Como sei se alguma ação foi tomada?",
    faq4A: "Você receberá um código de caso único para verificar o status do seu caso e trocar mensagens com os investigadores.",
  },
  // We'll fall back to English for others for brevity in this mock
};

export default function LandingPage({ onStart }: { onStart: (languageId: string) => void }) {
  const [lang, setLang] = useState('en');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const t = landingTranslations[lang] || landingTranslations['en'];

  return (
    <div className="min-h-screen bg-[#F7F2E9] font-sans text-[#55504A] flex flex-col relative overflow-hidden">
      {/* Subtle Grain Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }}></div>

      {/* Navigation */}
      <nav className="relative z-50 px-6 lg:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center text-[#2F5D4F]">
          <Shield size={28} className="mr-2" />
          <span className="font-serif font-bold text-2xl tracking-tight text-[#241F1C]">SpeakUp</span>
        </div>
        <div className="flex items-center bg-white/50 backdrop-blur-md rounded-full px-4 py-2 border border-[#2F5D4F]/10 shadow-sm">
          <Globe size={18} className="text-[#2F5D4F] mr-2" />
          <select 
            className="bg-transparent text-[#241F1C] font-medium focus:outline-none cursor-pointer appearance-none pr-4"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            {languages.map(l => (
              <option key={l.id} value={l.id} className="text-[#241F1C]">{l.name}</option>
            ))}
          </select>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative flex-1 flex flex-col lg:flex-row items-center px-6 lg:px-12 py-12 lg:py-20 max-w-[1400px] mx-auto w-full gap-12 lg:gap-20">
        {/* Left Column - Text */}
        <div className="flex-1 w-full lg:w-[55%] relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl lg:text-7xl font-serif font-bold text-[#241F1C] mb-6 leading-[1.1] tracking-tight"
          >
            {t.heroTitle}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg md:text-xl text-[#55504A] mb-10 max-w-xl font-normal leading-relaxed"
          >
            {t.heroSub}
          </motion.p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStart(lang)}
              className="bg-[#2F5D4F] text-[#F7F2E9] px-8 py-4 rounded-full font-medium text-lg inline-flex items-center shadow-[0_4px_20px_-2px_rgba(47,93,79,0.3)] hover:shadow-[0_8px_30px_-4px_rgba(47,93,79,0.4)] transition-all"
            >
              {t.startBtn} <ArrowRight className="ml-2" size={20} />
            </motion.button>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-[#55504A] text-sm max-w-[200px] leading-relaxed font-medium bg-[#B8935A]/10 px-4 py-2 rounded-full border border-[#B8935A]/20"
            >
              {t.reassuranceText}
            </motion.div>
          </div>
        </div>

        {/* Right Column - Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full lg:w-[45%] h-[50vh] lg:h-[70vh] rounded-[2.5rem] overflow-hidden relative shadow-[0_20px_50px_-12px_rgba(85,80,74,0.2)]"
        >
          <img 
            src="https://images.unsplash.com/photo-1555421689-491a97ff2040?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="Person interacting with phone" 
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>

      {/* How it works section (Bento Grid) */}
      <div className="py-24 px-6 lg:px-12 relative z-20 max-w-[1400px] mx-auto w-full">
        <div className="mb-16 max-w-2xl">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#241F1C] mb-6">{t.howItWorks}</h2>
          <div className="w-20 h-1 bg-[#2F5D4F] rounded-full"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 auto-rows-[minmax(180px,auto)]">
          {/* Feature 3 (100% Anonymous) - Spans 2 columns, Dark Teal */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-2 row-span-2 bg-[#2F5D4F] rounded-[32px] p-10 lg:p-14 shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] flex flex-col justify-between"
          >
            <div className="w-16 h-16 bg-[#B8935A] rounded-full flex items-center justify-center text-[#241F1C] mb-8">
              <Lock size={32} />
            </div>
            <div>
              <h3 className="text-2xl md:text-4xl font-serif font-bold text-[#F7F2E9] mb-4">{t.step3Title}</h3>
              <p className="text-[#F7F2E9]/80 text-lg leading-relaxed max-w-lg">{t.step3Desc}</p>
            </div>
          </motion.div>

          {/* Feature 1 (Medium) - Small card */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-[32px] p-10 shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] flex flex-col justify-center"
          >
            <div className="w-12 h-12 bg-[#2F5D4F] rounded-full flex items-center justify-center text-white mb-6">
              <MessageSquare size={24} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#241F1C] mb-3">{t.step1Title}</h3>
            <p className="text-[#55504A] leading-relaxed">{t.step1Desc}</p>
          </motion.div>

          {/* Feature 2 (Language) - Small card */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-[32px] p-10 shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] flex flex-col justify-center"
          >
            <div className="w-12 h-12 bg-[#2F5D4F] rounded-full flex items-center justify-center text-white mb-6">
              <Mic size={24} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#241F1C] mb-3">{t.step2Title}</h3>
            <p className="text-[#55504A] leading-relaxed">{t.step2Desc}</p>
          </motion.div>

          {/* Feature 4 (Follow up) - Small card */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="md:col-span-2 lg:col-span-1 bg-white rounded-[32px] p-10 shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] flex flex-col justify-center"
          >
            <div className="w-12 h-12 bg-[#2F5D4F] rounded-full flex items-center justify-center text-white mb-6">
              <CheckCircle size={24} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#241F1C] mb-3">{t.step4Title}</h3>
            <p className="text-[#55504A] leading-relaxed">{t.step4Desc}</p>
          </motion.div>
        </div>
      </div>

      {/* What Happens After You Report */}
      <div className="py-24 px-6 lg:px-12 relative z-20 max-w-[1400px] mx-auto w-full">
        <div className="mb-16 max-w-2xl text-center mx-auto">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#241F1C] mb-6">{t.whatHappensTitle}</h2>
          <div className="w-20 h-1 bg-[#B8935A] rounded-full mx-auto"></div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {[1, 2, 3, 4].map((num) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: num * 0.1 }}
              className="bg-white rounded-[32px] p-8 lg:p-10 shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 bg-[#B8935A] rounded-full flex items-center justify-center text-[#F7F2E9] mb-6">
                {num === 1 && <Lock size={28} />}
                {num === 2 && <Shield size={28} />}
                {num === 3 && <MessageSquare size={28} />}
                {num === 4 && <CheckCircle size={28} />}
              </div>
              <p className="text-[#241F1C] font-medium text-lg leading-relaxed">
                {t[`process${num}`]}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-24 px-6 lg:px-12 relative z-20 max-w-[1400px] mx-auto w-full">
        <div className="mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#241F1C] mb-4">{t.faqTitle}</h2>
          <div className="w-20 h-1 bg-[#2F5D4F] rounded-full"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {[1, 2, 3, 4].map((num) => {
            const isOpen = openFaq === num;
            return (
              <div 
                key={num} 
                className={`bg-white rounded-[24px] shadow-[0_8px_30px_-4px_rgba(85,80,74,0.08)] overflow-hidden transition-colors duration-300 ${isOpen ? 'bg-[#2F5D4F]/5' : ''}`}
              >
                <button 
                  onClick={() => setOpenFaq(isOpen ? null : num)}
                  className="w-full text-left px-8 py-6 flex items-start justify-between focus:outline-none"
                >
                  <span className="font-sans font-medium text-lg text-[#241F1C] pr-4">{t[`faq${num}Q`]}</span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className={`mt-1 flex-shrink-0 ${isOpen ? 'text-[#2F5D4F]' : 'text-[#55504A]/50'}`}
                  >
                    <ChevronDown size={20} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-8 pb-6 text-[#55504A] leading-relaxed font-sans">
                        {t[`faq${num}A`]}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
