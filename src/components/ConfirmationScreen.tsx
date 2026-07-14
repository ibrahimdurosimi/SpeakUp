import { CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ConfirmationScreen({ caseCode }: { caseCode: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-50 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="mb-8 bg-teal-100 p-6 rounded-full text-teal-600 shadow-sm"
      >
        <CheckCircle size={64} className="fill-teal-100" />
      </motion.div>
      
      <h1 className="text-3xl font-semibold text-slate-800 mb-4">
        Thank you.
      </h1>
      <p className="text-lg text-slate-600 mb-8 max-w-sm">
        Your report has been submitted securely and confidentially.
      </p>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full max-w-sm mb-6">
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">
          Your Case Reference
        </p>
        <div className="text-3xl font-mono font-bold text-slate-800 tracking-widest bg-slate-50 py-4 rounded-xl border border-slate-100">
          {caseCode}
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-amber-800 text-sm max-w-sm text-left">
        <strong>Important:</strong> Please save or write down this code. You can use it later to check the status of your report or provide more details — you won't need to share who you are.
      </div>
    </div>
  );
}
