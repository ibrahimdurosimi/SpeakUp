export const languages = [
  { id: 'en', name: 'English' },
  { id: 'fr', name: 'Français' },
  { id: 'pt', name: 'Português' },
  { id: 'sw', name: 'Kiswahili' },
  { id: 'ha', name: 'Hausa' },
  { id: 'yo', name: 'Yorùbá' },
  { id: 'ar', name: 'العربية' }
];

export const translations = {
  en: "Welcome. You can type a message, send a voice note, or attach a photo or video. Whatever is easiest for you.",
  fr: "Bienvenue. Vous pouvez taper un message, envoyer une note vocale, ou joindre une photo ou une vidéo. Ce qui est le plus facile pour vous.",
  pt: "Bem-vindo. Você pode digitar uma mensagem, enviar uma nota de voz, ou anexar uma foto ou vídeo. O que for mais fácil para você.",
  sw: "Karibu. Unaweza kuandika ujumbe, kutuma sauti, au kuweka picha au video. Chochote kilicho rahisi kwako.",
  ha: "Barka da zuwa. Kuna iya rubuta sako, aiko da muryar murya, ko saka hoto ko bidiyo. Duk abin da ya fi sauƙi a gare ku.",
  yo: "Ẹ kú àbọ̀. Ẹ le tẹ ìfiranṣẹ, firanṣẹ ohùn, tabi fi àwòrán ránsẹ. Èyíkéyìí tí ó bá rọrùn fún yín.",
  ar: "مرحباً. يمكنك كتابة رسالة، أو إرسال ملاحظة صوتية، أو إرفاق صورة أو فيديو. أياً كان الأسهل لك.",
  voice_only: "Welcome. Please press the microphone button to start speaking."
};

export const mockCases = [
  { id: 'SPK-4821', country: 'Nigeria', category: 'Fraud', severity: 'high', status: 'New', date: '2026-07-14' },
  { id: 'SPK-3910', country: 'France', category: 'Harassment', severity: 'urgent', status: 'Under Review', date: '2026-07-13' },
  { id: 'SPK-1029', country: 'Brazil', category: 'Safety', severity: 'medium', status: 'Investigating', date: '2026-07-12' },
  { id: 'SPK-5582', country: 'Kenya', category: 'Discrimination', severity: 'low', status: 'Resolved', date: '2026-07-10' },
  { id: 'SPK-8821', country: 'Nigeria', category: 'Corruption', severity: 'urgent', status: 'New', date: '2026-07-14' },
  { id: 'SPK-2291', country: 'USA', category: 'Other', severity: 'low', status: 'New', date: '2026-07-14' },
  { id: 'SPK-7344', country: 'UK', category: 'Harassment', severity: 'high', status: 'Investigating', date: '2026-07-11' },
  { id: 'SPK-1123', country: 'Brazil', category: 'Fraud', severity: 'medium', status: 'Under Review', date: '2026-07-13' },
  { id: 'SPK-9901', country: 'Nigeria', category: 'Safety', severity: 'urgent', status: 'Resolved', date: '2026-07-08' },
];

export const mockCaseDetails = {
  'SPK-4821': {
    id: 'SPK-4821',
    country: 'Nigeria',
    category: 'Fraud',
    severity: 'high',
    status: 'New',
    date: '2026-07-14',
    time: '14:32:05 UTC',
    aiSummary: {
      what: 'Vendor inflating invoices for office supplies and splitting the difference with the local procurement manager.',
      when: 'Ongoing for the past 6 months, most recently last Tuesday.',
      where: 'Lagos Branch Office, Procurement Department.',
      who: 'John Doe (Procurement Manager) and XYZ Supplies Ltd.',
    },
    reporterSummary: "I am reporting an ongoing issue in the Lagos branch where the procurement manager, John Doe, is inflating invoices from XYZ Supplies Ltd and taking a cut. This has been happening for 6 months.",
    evidence: [
      {
        id: 'e1',
        type: 'text',
        timestamp: '14:28:10 UTC',
        content: 'Hi, I need to report something happening in the Lagos office.',
      },
      {
        id: 'e2',
        type: 'voice',
        timestamp: '14:29:45 UTC',
        transcript: 'The procurement manager, John Doe, is working with a vendor called XYZ Supplies. They inflate the invoice by 20% and he takes the extra cash.',
        originalTranscript: 'John Doe wey be procurement manager dey collabo with XYZ Supplies. Dem dey over-bill by 20% make he collect the extra.',
        language: 'Pidgin / English',
      },
      {
        id: 'e3',
        type: 'image',
        timestamp: '14:30:20 UTC',
        url: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        caption: 'Photograph of a printed invoice from XYZ Supplies Ltd showing modified totals and handwritten notes.',
      },
      {
        id: 'e4',
        type: 'text',
        timestamp: '14:31:05 UTC',
        content: 'It happened again last Tuesday. I found this paper on the copier.',
      }
    ],
    internalNotes: [
      { id: 'n1', role: 'Global Compliance', timestamp: '2026-07-14 15:10:00 UTC', content: 'Reviewed evidence. The invoice clearly shows discrepancies. Need to verify John Doe\'s approval limits.' }
    ],
    reporterMessages: [
      { id: 'm1', sender: 'investigator', timestamp: '2026-07-14 15:15:00 UTC', content: 'Thank you for your report. Do you have access to the original electronic invoice, or just this printed copy?' },
      { id: 'm2', sender: 'reporter', timestamp: '2026-07-14 15:42:00 UTC', content: 'Just the printed copy. I can try to find more if you need them.' }
    ]
  }
};

