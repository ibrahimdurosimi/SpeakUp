import React, { useState } from 'react';
import { ArrowLeft, Clock, MessageSquare, Lock, Image as ImageIcon, Mic } from 'lucide-react';
import { mockCaseDetails } from '../data';

export default function CaseDetailView({ caseId, onBack }: { caseId: string, onBack: () => void }) {
  const caseData = mockCaseDetails[caseId as keyof typeof mockCaseDetails];
  const [status, setStatus] = useState(caseData?.status || 'New');
  const [internalNote, setInternalNote] = useState('');
  const [reporterMessage, setReporterMessage] = useState('');

  if (!caseData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-stone-50 p-6">
        <p className="text-stone-500 font-medium mb-4">Case details not found in mock data.</p>
        <button onClick={onBack} className="text-brand-primary font-medium hover:underline">
          Go back to queue
        </button>
      </div>
    );
  }

  const SeverityBadge = ({ severity }: { severity: string }) => {
    const colors = {
      low: 'bg-green-100 text-green-800 border-green-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      urgent: 'bg-red-100 text-red-800 border-red-200 font-bold',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs uppercase tracking-wider font-semibold border ${colors[severity as keyof typeof colors] || colors.low}`}>
        {severity}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-stone-50">
      {/* Header */}
      <div className="h-16 bg-white border-b border-stone-200 flex items-center px-6 shrink-0 justify-between">
        <div className="flex items-center">
          <button onClick={onBack} className="mr-4 p-2 -ml-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="font-serif font-bold text-xl text-brand-text-heading mr-4">{caseData.id}</h2>
          <SeverityBadge severity={caseData.severity} />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-stone-500">Status:</span>
          <select 
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-white border border-stone-200 text-stone-700 py-1.5 pl-3 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-primary/50 cursor-pointer appearance-none"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236b7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.2em' }}
          >
            <option value="New">New</option>
            <option value="Under Review">Under Review</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        {/* Left Column: Summary */}
        <div className="w-full md:w-1/2 overflow-y-auto border-r border-stone-200 p-6 bg-white">
          <div className="mb-6 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-stone-500">
              <Clock size={16} /> <span className="font-medium text-stone-700">{caseData.date} {caseData.time}</span>
            </div>
            <div className="flex items-center gap-1.5 text-stone-500">
              <span className="font-semibold text-stone-400 uppercase tracking-wider text-xs">Category:</span>
              <span className="font-medium text-stone-700">{caseData.category}</span>
            </div>
            <div className="flex items-center gap-1.5 text-stone-500">
              <span className="font-semibold text-stone-400 uppercase tracking-wider text-xs">Country:</span>
              <span className="font-medium text-stone-700">{caseData.country}</span>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="font-serif font-bold text-lg text-brand-text-heading mb-4 border-b border-stone-100 pb-2">AI Case Summary</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">What</h4>
                <p className="text-stone-700 leading-relaxed font-sans text-[15px]">{caseData.aiSummary.what}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">When</h4>
                <p className="text-stone-700 leading-relaxed font-sans text-[15px]">{caseData.aiSummary.when}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">Where</h4>
                <p className="text-stone-700 leading-relaxed font-sans text-[15px]">{caseData.aiSummary.where}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">Who Involved</h4>
                <p className="text-stone-700 leading-relaxed font-sans text-[15px]">{caseData.aiSummary.who}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-serif font-bold text-lg text-brand-text-heading mb-4 border-b border-stone-100 pb-2">Confirmed by Reporter</h3>
            <blockquote className="border-l-4 border-brand-primary pl-4 py-1 pr-2 bg-stone-50 rounded-r-lg text-stone-700 italic font-sans text-[15px] leading-relaxed">
              "{caseData.reporterSummary}"
            </blockquote>
          </div>
        </div>

        {/* Right Column: Evidence & Timeline */}
        <div className="w-full md:w-1/2 flex flex-col bg-stone-50/50">
          <div className="p-4 border-b border-stone-200 bg-white shrink-0 flex items-center gap-2 text-stone-700 font-semibold font-serif">
            <Clock size={18} className="text-brand-primary" /> Submission Timeline
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {caseData.evidence.map((item, idx) => (
              <div key={item.id} className="relative pl-6">
                {/* Timeline line */}
                {idx !== caseData.evidence.length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-[-24px] w-0.5 bg-stone-200" />
                )}
                {/* Timeline dot */}
                <div className="absolute left-1 top-1.5 w-[14px] h-[14px] rounded-full border-2 border-brand-primary bg-white z-10" />
                
                <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                      {item.type === 'text' && <MessageSquare size={14} />}
                      {item.type === 'voice' && <Mic size={14} />}
                      {item.type === 'image' && <ImageIcon size={14} />}
                      {item.type}
                    </span>
                    <span className="text-xs font-mono text-stone-400">{item.timestamp}</span>
                  </div>
                  
                  {item.type === 'text' && (
                    <p className="text-stone-700 text-[15px] leading-relaxed font-sans">{item.content}</p>
                  )}
                  
                  {item.type === 'voice' && (
                    <div className="space-y-3">
                      <div className="bg-stone-50 p-3 rounded-lg border border-stone-100">
                        <p className="text-xs font-semibold text-stone-500 mb-1">Translated Transcript ({item.language} → English)</p>
                        <p className="text-stone-700 text-[15px] leading-relaxed">{item.transcript}</p>
                      </div>
                      <div className="px-3">
                        <p className="text-xs font-semibold text-stone-400 mb-1">Original ({item.language})</p>
                        <p className="text-stone-500 text-sm italic">{item.originalTranscript}</p>
                      </div>
                    </div>
                  )}
                  
                  {item.type === 'image' && (
                    <div className="space-y-3">
                      <img src={item.url} alt="Evidence" className="w-full h-48 object-cover rounded-lg border border-stone-200" />
                      <div className="bg-stone-50 p-3 rounded-lg border border-stone-100">
                        <p className="text-xs font-semibold text-stone-500 mb-1">AI Image Description</p>
                        <p className="text-stone-700 text-sm">{item.caption}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Notes and Messaging */}
      <div className="h-64 shrink-0 flex flex-col md:flex-row border-t border-stone-200 bg-white">
        
        {/* Investigator Notes (Internal) */}
        <div className="flex-1 border-r border-stone-200 flex flex-col bg-stone-50">
          <div className="p-3 border-b border-stone-200 bg-stone-100/50 flex items-center justify-between shrink-0">
            <span className="font-semibold text-stone-700 text-sm flex items-center gap-1.5">
              <Lock size={16} className="text-stone-500" /> Internal Notes
            </span>
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider bg-stone-200 px-2 py-0.5 rounded">Not visible to reporter</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {caseData.internalNotes.map(note => (
              <div key={note.id} className="bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-stone-500">{note.role}</span>
                  <span className="text-[11px] font-mono text-stone-400">{note.timestamp}</span>
                </div>
                <p className="text-stone-700 text-sm leading-relaxed">{note.content}</p>
              </div>
            ))}
          </div>
          
          <div className="p-3 bg-white border-t border-stone-200 shrink-0">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={internalNote}
                onChange={e => setInternalNote(e.target.value)}
                placeholder="Add internal note..." 
                className="flex-1 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary" 
              />
              <button className="bg-stone-200 text-stone-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-300 transition-colors">Save</button>
            </div>
          </div>
        </div>

        {/* Message Reporter (External) */}
        <div className="flex-1 flex flex-col bg-white">
          <div className="p-3 border-b border-stone-200 bg-brand-bg/50 flex items-center justify-between shrink-0">
            <span className="font-semibold text-brand-text-heading text-sm flex items-center gap-1.5">
              <MessageSquare size={16} className="text-brand-primary" /> Message Reporter
            </span>
            <span className="text-[11px] font-bold text-brand-primary uppercase tracking-wider bg-brand-primary/10 px-2 py-0.5 rounded">Visible to reporter</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {caseData.reporterMessages.map(msg => (
               <div key={msg.id} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.sender === 'investigator' ? 'bg-brand-primary text-white self-end ml-auto rounded-br-sm shadow-sm' : 'bg-stone-100 text-stone-800 self-start rounded-bl-sm border border-stone-200'}`}>
                 <div className="mb-1 opacity-70 text-[10px] font-mono uppercase tracking-wider">{msg.sender === 'investigator' ? 'You' : 'Reporter'} • {msg.timestamp.split(' ')[1]}</div>
                 {msg.content}
               </div>
             ))}
          </div>
          
          <div className="p-3 border-t border-stone-200 shrink-0">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={reporterMessage}
                onChange={e => setReporterMessage(e.target.value)}
                placeholder="Ask reporter a question..." 
                className="flex-1 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-primary" 
              />
              <button className="bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
