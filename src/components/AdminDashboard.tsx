import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Shield, LayoutDashboard, CheckCircle, Settings, ChevronDown, Filter, ChevronUp, ChevronDown as ChevronDownIcon, Eye } from 'lucide-react';
import { mockCases } from '../data';
import CaseDetailView from './CaseDetailView';

type SortField = 'id' | 'country' | 'category' | 'severity' | 'status' | 'date';
type SortOrder = 'asc' | 'desc';

export default function AdminDashboard() {
  const [viewRole, setViewRole] = useState<'All Countries (HQ)' | 'Nigeria'>('All Countries (HQ)');
  const [activeTab, setActiveTab] = useState<'queue' | 'resolved' | 'settings'>('queue');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  
  const [filterCountry, setFilterCountry] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredCases = useMemo(() => {
    let cases = mockCases;
    
    // Role filter
    if (viewRole === 'Nigeria') {
      cases = cases.filter(c => c.country === 'Nigeria');
    }
    
    // Tab filter
    if (activeTab === 'resolved') {
      cases = cases.filter(c => c.status === 'Resolved');
    } else if (activeTab === 'queue') {
      cases = cases.filter(c => c.status !== 'Resolved');
    }
    
    // User filters
    if (filterCountry !== 'All') cases = cases.filter(c => c.country === filterCountry);
    if (filterCategory !== 'All') cases = cases.filter(c => c.category === filterCategory);
    if (filterStatus !== 'All') cases = cases.filter(c => c.status === filterStatus);
    
    // Sort
    cases.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      
      if (sortField === 'severity') {
        const order = { 'low': 1, 'medium': 2, 'high': 3, 'urgent': 4 };
        valA = order[a.severity as keyof typeof order] as any;
        valB = order[b.severity as keyof typeof order] as any;
      }
      
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return cases;
  }, [viewRole, activeTab, filterCountry, filterCategory, filterStatus, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  if (selectedCaseId) {
    return <CaseDetailView caseId={selectedCaseId} onBack={() => setSelectedCaseId(null)} />;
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

  const StatusBadge = ({ status }: { status: string }) => {
    return (
      <span className="bg-stone-100 text-stone-700 border border-stone-200 px-2.5 py-0.5 rounded text-xs font-semibold">
        {status}
      </span>
    );
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronDownIcon size={14} className="text-stone-300 ml-1 opacity-0 group-hover:opacity-100" />;
    return sortOrder === 'asc' ? <ChevronUp size={14} className="text-brand-primary ml-1" /> : <ChevronDownIcon size={14} className="text-brand-primary ml-1" />;
  };

  const thClass = "px-4 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider cursor-pointer group hover:bg-stone-100/50 transition-colors select-none";

  return (
    <div className="min-h-screen bg-stone-50 flex font-sans text-stone-800">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-stone-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-stone-200">
          <Shield size={24} className="text-brand-primary mr-2" />
          <span className="font-serif font-bold text-xl text-brand-text-heading">SpeakUp</span>
        </div>
        <div className="p-4 flex-1">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-4 px-2">Investigator</p>
          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab('queue')}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors font-medium ${activeTab === 'queue' ? 'bg-brand-primary/10 text-brand-primary' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              <LayoutDashboard size={18} className="mr-3" /> Case Queue
            </button>
            <button 
              onClick={() => setActiveTab('resolved')}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors font-medium ${activeTab === 'resolved' ? 'bg-brand-primary/10 text-brand-primary' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              <CheckCircle size={18} className="mr-3" /> Resolved
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors font-medium ${activeTab === 'settings' ? 'bg-brand-primary/10 text-brand-primary' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              <Settings size={18} className="mr-3" /> Settings
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top bar */}
        <div className="h-16 bg-white border-b border-stone-200 flex items-center px-6 justify-between shrink-0">
          <h2 className="font-serif font-semibold text-lg text-brand-text-heading">
            {activeTab === 'queue' ? 'Active Case Queue' : activeTab === 'resolved' ? 'Resolved Cases' : 'Settings'}
          </h2>
          <div className="flex items-center">
            <span className="text-sm text-stone-500 mr-3 font-medium">Role:</span>
            <div className="relative">
              <select 
                className="appearance-none bg-stone-100 border border-stone-200 text-stone-700 py-1.5 pl-3 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-primary/50 cursor-pointer"
                value={viewRole}
                onChange={(e) => setViewRole(e.target.value as any)}
              >
                <option value="All Countries (HQ)">Viewing: All Countries (HQ)</option>
                <option value="Nigeria">Viewing: Nigeria</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-b border-stone-200 p-4 shrink-0 flex items-center gap-4">
          <div className="flex items-center text-sm font-medium text-stone-500 mr-2">
            <Filter size={16} className="mr-2" /> Filters
          </div>
          
          <select 
            className="bg-white border border-stone-200 text-stone-700 py-1.5 px-3 rounded-lg text-sm focus:outline-none focus:border-brand-primary"
            value={filterCountry} onChange={(e) => setFilterCountry(e.target.value)}
          >
            <option value="All">All Countries</option>
            <option value="Nigeria">Nigeria</option>
            <option value="France">France</option>
            <option value="Brazil">Brazil</option>
            <option value="Kenya">Kenya</option>
            <option value="USA">USA</option>
            <option value="UK">UK</option>
          </select>
          
          <select 
            className="bg-white border border-stone-200 text-stone-700 py-1.5 px-3 rounded-lg text-sm focus:outline-none focus:border-brand-primary"
            value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Fraud">Fraud</option>
            <option value="Harassment">Harassment</option>
            <option value="Safety">Safety</option>
            <option value="Discrimination">Discrimination</option>
            <option value="Corruption">Corruption</option>
            <option value="Other">Other</option>
          </select>
          
          <select 
            className="bg-white border border-stone-200 text-stone-700 py-1.5 px-3 rounded-lg text-sm focus:outline-none focus:border-brand-primary"
            value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Under Review">Under Review</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
          
          <input type="date" className="bg-white border border-stone-200 text-stone-700 py-1.5 px-3 rounded-lg text-sm focus:outline-none focus:border-brand-primary" />
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto p-6 bg-stone-50/50">
          <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.02)] border border-stone-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className={thClass} onClick={() => handleSort('id')}>
                    <div className="flex items-center">Case ID <SortIcon field="id" /></div>
                  </th>
                  <th className={thClass} onClick={() => handleSort('country')}>
                    <div className="flex items-center">Country <SortIcon field="country" /></div>
                  </th>
                  <th className={thClass} onClick={() => handleSort('category')}>
                    <div className="flex items-center">Category <SortIcon field="category" /></div>
                  </th>
                  <th className={thClass} onClick={() => handleSort('severity')}>
                    <div className="flex items-center">Severity <SortIcon field="severity" /></div>
                  </th>
                  <th className={thClass} onClick={() => handleSort('status')}>
                    <div className="flex items-center">Status <SortIcon field="status" /></div>
                  </th>
                  <th className={thClass} onClick={() => handleSort('date')}>
                    <div className="flex items-center">Date Submitted <SortIcon field="date" /></div>
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredCases.length > 0 ? (
                  filteredCases.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/80 transition-colors group">
                      <td className="px-4 py-2.5 text-sm font-mono font-medium text-stone-700">{c.id}</td>
                      <td className="px-4 py-2.5 text-sm text-stone-600">{c.country}</td>
                      <td className="px-4 py-2.5 text-sm text-stone-600 font-medium">{c.category}</td>
                      <td className="px-4 py-2.5"><SeverityBadge severity={c.severity} /></td>
                      <td className="px-4 py-2.5"><StatusBadge status={c.status} /></td>
                      <td className="px-4 py-2.5 text-sm text-stone-500">{c.date}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button onClick={() => setSelectedCaseId(c.id)} className="text-brand-primary hover:text-emerald-800 font-medium text-sm flex items-center justify-end w-full group-hover:underline decoration-brand-primary/30 underline-offset-4">
                          <Eye size={16} className="mr-1.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-stone-500 text-sm">
                      No cases found matching these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
