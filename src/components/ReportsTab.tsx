import React, { useEffect, useState } from 'react';
import { Printer, Scale, UserSquare, LayoutTemplate, ArrowUpRight, ArrowDownRight, Calendar } from "lucide-react";

export function ReportsTab() {
  const [activeReport, setActiveReport] = useState<'trial' | 'entity' | 'pnl' | null>(null);
  
  // Data states
  const [books, setBooks] = useState<any[]>([]);
  const [entities, setEntities] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  
  // Selection states
  const [selectedEntity, setSelectedEntity] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  
  // Report Result State
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/books').then(r => r.json()).then(setBooks);
    fetch('/api/entities').then(r => r.json()).then(setEntities);
    fetch('/api/projects').then(r => r.json()).then(setProjects);
  }, []);

  const buildDateParams = () => {
    const params = new URLSearchParams();
    if (fromDate) params.append('from_date', fromDate);
    if (toDate) params.append('to_date', toDate);
    return params.toString() ? `&${params.toString()}` : '';
  };

  const buildDateParamsFirst = () => {
    const params = new URLSearchParams();
    if (fromDate) params.append('from_date', fromDate);
    if (toDate) params.append('to_date', toDate);
    return params.toString() ? `?${params.toString()}` : '';
  };

  const runTrialBalance = async () => {
    const res = await fetch(`/api/reports/trial-balance${buildDateParamsFirst()}`);
    const data = await res.json();
    setReportData({ type: 'trial', data });
    setActiveReport('trial');
  };

  const runEntityStatement = async () => {
    if (!selectedEntity) return;
    const res = await fetch(`/api/reports/entity-statement?entityId=${selectedEntity}${buildDateParams()}`);
    const data = await res.json();
    setReportData({ type: 'entity', data });
    setActiveReport('entity');
  };

  const runProjectPnL = async () => {
    if (!selectedProject) return;
    const res = await fetch(`/api/reports/project-pnl?projectId=${selectedProject}${buildDateParams()}`);
    const data = await res.json();
    setReportData({ type: 'pnl', data });
    setActiveReport('pnl');
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center print:hidden gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Advanced Reports</h2>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-2 shadow-sm w-full sm:w-auto">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input 
              type="date" 
              className="text-sm outline-none text-slate-700 bg-transparent"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <span className="text-slate-400 font-medium">to</span>
            <input 
              type="date" 
              className="text-sm outline-none text-slate-700 bg-transparent"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          {activeReport && (
            <button onClick={handlePrint} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition shadow-sm w-full md:w-auto justify-center">
              <Printer className="w-4 h-4" />
              Print Report
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
         {/* Trial Balance Card */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-3 mb-4">
               <div className="bg-indigo-50 p-2 rounded-lg"><Scale className="w-5 h-5 text-indigo-600" /></div>
               <h3 className="font-bold text-slate-800">Trial Balance</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6 flex-1">A comprehensive view of all ledger books and their balances, ensuring Debits = Credits.</p>
            <button onClick={runTrialBalance} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium py-2 rounded transition">Generate</button>
         </div>

         {/* Entity Statement Card */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-3 mb-4">
               <div className="bg-emerald-50 p-2 rounded-lg"><UserSquare className="w-5 h-5 text-emerald-600" /></div>
               <h3 className="font-bold text-slate-800">Statement of Account</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4 flex-1">View the complete transaction history and running balance for a specific partner or contractor.</p>
            <select className="border border-slate-300 p-2 rounded text-sm mb-2 outline-none" value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
               <option value="">Select Entity...</option>
               {entities.map(e => <option key={e.id} value={e.id}>{e.name} ({e.type})</option>)}
            </select>
            <button disabled={!selectedEntity} onClick={runEntityStatement} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium py-2 rounded transition disabled:opacity-50">Generate</button>
         </div>

         {/* Project P&L Card */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-3 mb-4">
               <div className="bg-orange-50 p-2 rounded-lg"><LayoutTemplate className="w-5 h-5 text-orange-600" /></div>
               <h3 className="font-bold text-slate-800">Project P&L</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4 flex-1">Analyze profitability for a specific project, breaking down revenues by unit and expenses by phase.</p>
            <select className="border border-slate-300 p-2 rounded text-sm mb-2 outline-none" value={selectedProject} onChange={e => setSelectedProject(e.target.value)}>
               <option value="">Select Project...</option>
               {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button disabled={!selectedProject} onClick={runProjectPnL} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium py-2 rounded transition disabled:opacity-50">Generate</button>
         </div>
      </div>

      {/* RENDER REPORTS */}
      {reportData && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 mt-8 animate-in fade-in slide-in-from-bottom-4">
          
          {/* Trial Balance Report */}
          {reportData.type === 'trial' && (
            <div>
               <div className="border-b-2 border-slate-800 pb-4 mb-6">
                 <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-tight">Consolidated Trial Balance</h1>
                 <div className="flex justify-between items-end mt-2">
                    <p className="text-slate-500 font-mono text-sm">Generated: {new Date().toLocaleString()}</p>
                    <p className="font-bold bg-slate-100 px-3 py-1 rounded text-slate-800 text-sm">EGP Currency</p>
                 </div>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                   <thead className="bg-slate-800 text-white">
                     <tr>
                       <th className="text-left font-semibold px-4 py-3 rounded-tl-lg">Account Name</th>
                       <th className="text-center font-semibold px-4 py-3">Classification</th>
                       <th className="text-right font-semibold px-4 py-3">Debit (+ Asset/Exp)</th>
                       <th className="text-right font-semibold px-4 py-3 rounded-tr-lg">Credit (- Liab/Rev/Eq)</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 border-x border-b border-slate-200">
                     {reportData.data.map((book: any, idx: number) => {
                        const bal = Number(book.balance);
                        let dr = 0, cr = 0;
                        if (bal > 0) dr = bal;
                        else if (bal < 0) cr = Math.abs(bal);
                        
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-semibold text-slate-800">{book.name}</td>
                            <td className="px-4 py-3 text-center text-xs tracking-wider uppercase text-slate-500">{book.type}</td>
                            <td className="px-4 py-3 text-right font-mono text-slate-900">{dr > 0 ? dr.toLocaleString(undefined, {minimumFractionDigits: 2}) : '-'}</td>
                            <td className="px-4 py-3 text-right font-mono text-slate-900">{cr > 0 ? cr.toLocaleString(undefined, {minimumFractionDigits: 2}) : '-'}</td>
                          </tr>
                        );
                     })}
                   </tbody>
                 </table>
               </div>
            </div>
          )}

          {/* Entity Statement Report */}
          {reportData.type === 'entity' && (
             <div>
               <div className="border-b-2 border-slate-800 pb-4 mb-6">
                 <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-tight">Statement of Account</h1>
                 <h2 className="text-xl text-slate-600 mt-1 font-semibold">{reportData.data.entity.name}</h2>
                 <div className="flex justify-between items-end mt-4">
                    <p className="text-slate-500 font-mono text-sm max-w-md">Entity Code: {reportData.data.entity.entity_code} | Classification: {reportData.data.entity.type.toUpperCase()}</p>
                    <p className="font-bold bg-slate-100 px-3 py-1 rounded text-slate-800 text-sm">Generated: {new Date().toLocaleDateString()}</p>
                 </div>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                   <thead className="bg-slate-800 text-white">
                     <tr>
                       <th className="text-left font-semibold px-4 py-3 rounded-tl-lg">Date</th>
                       <th className="text-left font-semibold px-4 py-3">Ref / Entry ID</th>
                       <th className="text-left font-semibold px-4 py-3">Description</th>
                       <th className="text-right font-semibold px-4 py-3">Amount Charged</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 border-x border-b border-slate-200">
                     {reportData.data.entries.length === 0 ? (
                        <tr><td colSpan={4} className="text-center py-6 text-slate-500 italic">No ledger entries found for this entity.</td></tr>
                     ) : (
                        reportData.data.entries.map((entry: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50">
                             <td className="px-4 py-3 text-slate-600">{new Date(entry.journal_entry.createdAt).toLocaleDateString()}</td>
                             <td className="px-4 py-3 font-mono text-xs text-slate-500">{entry.journal_entry.id.split('-')[0]}</td>
                             <td className="px-4 py-3">
                                <span className="font-medium text-slate-800">{entry.journal_entry.description}</span>
                                {entry.project && <span className="ml-2 bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">{entry.project.name}</span>}
                                <div className="text-xs text-slate-500 mt-0.5">Book: {entry.book.name}</div>
                             </td>
                             <td className={`px-4 py-3 text-right font-mono font-medium ${Number(entry.amount) > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                {Number(entry.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                             </td>
                          </tr>
                        ))
                     )}
                   </tbody>
                 </table>
               </div>
             </div>
          )}

          {/* Project P&L Report */}
          {reportData.type === 'pnl' && (
             <div>
               <div className="border-b-2 border-slate-800 pb-4 mb-6">
                 <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-tight">Project P&L (Profit & Loss)</h1>
                 <h2 className="text-xl text-slate-600 mt-1 font-semibold">{reportData.data.project.name}</h2>
               </div>
               
               {/* Process PNL logic inline for rendering */}
               {(() => {
                  const entries = reportData.data.entries;
                  let revenueTotal = 0;
                  let expenseTotal = 0;
                  const phaseCosts: Record<string, number> = {};
                  const unitRevs: Record<string, number> = {};

                  entries.forEach((e: any) => {
                     const amt = Number(e.amount);
                     // Usually Liability/Revenue are negative in Double Entry DB logic if we store raw values
                     // We will classify purely by Book Type
                     if (e.book.type === 'Revenue') {
                        // Revenue is stored negatively (Credit) in pure debit=credit systems
                        const val = Math.abs(amt);
                        revenueTotal += val;
                        if (e.unit) {
                           unitRevs[e.unit.unit_code] = (unitRevs[e.unit.unit_code] || 0) + val;
                        }
                     }
                     if (e.book.type === 'Expense') {
                        // Expenses are Debit (Positive)
                        const val = Math.abs(amt); // ensuring non-negative display
                        expenseTotal += val;
                        if (e.phase) {
                           phaseCosts[e.phase.name] = (phaseCosts[e.phase.name] || 0) + val;
                        }
                     }
                  });

                  return (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                           <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2"><ArrowDownRight className="w-5 h-5 text-red-500"/> Project Expenses by Phase</h3>
                           <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                              {Object.keys(phaseCosts).length === 0 ? <p className="text-sm text-slate-500 italic">No phase-linked expenses recorded.</p> : 
                                 Object.entries(phaseCosts).map(([phase, total]) => (
                                    <div key={phase} className="flex justify-between items-center border-b border-slate-200 pb-2">
                                       <span className="text-slate-700 font-medium">{phase}</span>
                                       <span className="font-mono">{total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                                    </div>
                                 ))
                              }
                              <div className="flex justify-between items-center pt-2 font-bold text-red-700">
                                 <span>Total Expenses</span>
                                 <span className="font-mono">{expenseTotal.toLocaleString(undefined, {minimumFractionDigits: 2})} EGP</span>
                              </div>
                           </div>
                        </div>

                        <div>
                           <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2"><ArrowUpRight className="w-5 h-5 text-emerald-500"/> Project Revenues by Unit</h3>
                           <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                              {Object.keys(unitRevs).length === 0 ? <p className="text-sm text-slate-500 italic">No unit-linked revenues recorded.</p> : 
                                 Object.entries(unitRevs).map(([unit, total]) => (
                                    <div key={unit} className="flex justify-between items-center border-b border-slate-200 pb-2">
                                       <span className="text-slate-700 font-medium">Unit {unit}</span>
                                       <span className="font-mono">{total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                                    </div>
                                 ))
                              }
                              <div className="flex justify-between items-center pt-2 font-bold text-emerald-700">
                                 <span>Total Revenue</span>
                                 <span className="font-mono">{revenueTotal.toLocaleString(undefined, {minimumFractionDigits: 2})} EGP</span>
                              </div>
                           </div>
                        </div>

                        <div className="md:col-span-2 mt-4 bg-indigo-900 text-white rounded-xl p-6 flex justify-between items-center shadow-lg">
                           <div>
                              <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mb-1">Net Project Margin</p>
                              <p className="text-3xl font-bold font-mono">{(revenueTotal - expenseTotal).toLocaleString(undefined, {minimumFractionDigits: 2})} EGP</p>
                           </div>
                           <div className="text-right">
                              <p className="text-indigo-200 text-sm">Revenue: {revenueTotal.toLocaleString()}</p>
                              <p className="text-rose-200 text-sm">Expense: {expenseTotal.toLocaleString()}</p>
                           </div>
                        </div>
                     </div>
                  );
               })()}
             </div>
          )}
          
        </div>
      )}
    </div>
  );
}
