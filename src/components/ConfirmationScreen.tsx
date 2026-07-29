import { CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ConfirmationScreen({ caseCode }: { caseCode: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-brand-bg bg-noise text-center relative">
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mb-8 bg-white p-6 rounded-full text-brand-primary shadow-warm"
        >
          <CheckCircle size={64} className="fill-brand-bg text-brand-primary" />
        </motion.div>
        
        <h1 className="text-3xl font-serif font-bold text-brand-text-heading mb-4 tracking-tight">
          Thank you.
        </h1>
        <p className="text-[19px] text-brand-text-body mb-8 max-w-sm font-sans">
          Your report has been submitted securely and confidentially.
        </p>

        <div className="bg-white p-6 rounded-2xl shadow-warm w-full max-w-sm mb-6">
          <p className="text-sm font-semibold text-brand-text-body uppercase tracking-wider mb-3">
            Your Case Reference
          </p>
          <div className="text-[32px] font-mono font-bold text-brand-text-heading tracking-widest bg-brand-bg py-4 rounded-xl shadow-inner">
            {caseCode}
          </div>
        </div>

        <div className="bg-white shadow-warm rounded-xl p-5 text-brand-text-body text-[16px] max-w-sm text-left leading-relaxed">
          <strong className="text-brand-text-heading">Important:</strong> Please save or write down this code. You can use it later to check the status of your report or provide more details — you won't need to share who you are.
        </div>
      </div>
    </div>
  );
}
