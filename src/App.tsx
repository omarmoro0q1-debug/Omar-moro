/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Building2, Users, Receipt, ShieldCheck, FileText, BarChart3, LayoutDashboard, Printer, BookMarked } from "lucide-react";
import { LedgerTab } from './components/LedgerTab';
import { ReportsTab } from './components/ReportsTab';
import { EntitiesTab } from './components/EntitiesTab';
import { ProjectsTab } from './components/ProjectsTab';
import { ChartOfAccountsTab } from './components/ChartOfAccountsTab';
import { DocumentAITab } from './components/DocumentAITab';
import { AuditTab } from './components/AuditTab';
import { DashboardTab } from './components/DashboardTab';

export default function App() {
  const [healthStatus, setHealthStatus] = useState<string>("Loading...");
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealthStatus(data.status))
      .catch(err => setHealthStatus("Error connecting to server."));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 p-4 flex items-center justify-between print:hidden sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
             <Building2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">ORF-COS System</h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handlePrint} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition border border-slate-200 shadow-sm">
             <Printer className="w-4 h-4 text-slate-500" /> Print Record
          </button>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            {healthStatus}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden print:overflow-visible">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col p-4 gap-1.5 print:hidden overflow-y-auto">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-2 px-4 shadow-none">Core Modules</div>
          <NavItem icon={<LayoutDashboard />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<Users />} label="Entities Directory" active={activeTab === 'entities'} onClick={() => setActiveTab('entities')} />
          <NavItem icon={<Building2 />} label="Projects & Phases" active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} />
          
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-6 px-4">Financial OS</div>
          <NavItem icon={<BookMarked />} label="Chart of Accounts" active={activeTab === 'coa'} onClick={() => setActiveTab('coa')} />
          <NavItem icon={<Receipt />} label="Financial Ledger" active={activeTab === 'ledger'} onClick={() => setActiveTab('ledger')} />
          <NavItem icon={<BarChart3 />} label="Advanced Reports" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
          
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-6 px-4">Compliance</div>
          <NavItem icon={<FileText />} label="Document AI" active={activeTab === 'documents'} onClick={() => setActiveTab('documents')} />
          <NavItem icon={<ShieldCheck />} label="Audit Logs" active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} />
        </aside>

        {/* Workspace */}
        <main className="flex-1 p-8 overflow-auto print:p-0 print:overflow-visible bg-slate-50/50 print:bg-white relative">

          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'entities' && <EntitiesTab />}
          {activeTab === 'projects' && <ProjectsTab />}
          {activeTab === 'coa' && <ChartOfAccountsTab />}
          {activeTab === 'ledger' && <LedgerTab />}
          {activeTab === 'reports' && <ReportsTab />}
          {activeTab === 'documents' && <DocumentAITab />}
          {activeTab === 'audit' && <AuditTab />}
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-left group ${active ? 'bg-indigo-600 text-white shadow-md font-semibold' : 'hover:bg-slate-800 text-slate-400 hover:text-slate-100 font-medium'}`}
    >
      <div className={`w-5 h-5 transition-colors ${active ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400'}`}>{icon}</div>
      <span className="text-sm tracking-wide">{label}</span>
    </button>
  );
}

