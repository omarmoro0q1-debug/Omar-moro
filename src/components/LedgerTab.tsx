import React, { useEffect, useState } from 'react';
import { Printer } from "lucide-react";

export function LedgerTab() {
  const [journals, setJournals] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [entities, setEntities] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [journalFilterEntity, setJournalFilterEntity] = useState<string>('');

  const [form, setForm] = useState({
    context_type: 'invoice',
    description: '',
    note: ''
  });

  const [entries, setEntries] = useState<any[]>([
    { book_id: '', amount: '', entity_id: '', project_id: '', phase_id: '', unit_id: '' },
    { book_id: '', amount: '', entity_id: '', project_id: '', phase_id: '', unit_id: '' }
  ]);

  useEffect(() => {
    fetch('/api/ledger/journals').then(r => r.json()).then(setJournals);
    fetch('/api/books').then(r => r.json()).then(setBooks);
    fetch('/api/entities').then(r => r.json()).then(setEntities);
    fetch('/api/projects').then(r => r.json()).then(setProjects);
  }, []);

  const totalAmount = entries.reduce((s, e) => s + Number(e.amount || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Math.abs(totalAmount) > 0.001) {
      alert("Transaction not balanced!");
      return;
    }

    const idempotencyKey = crypto.randomUUID();
    const res = await fetch('/api/ledger/transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify({
         ...form,
         entries: entries.map(x => ({ ...x, amount: Number(x.amount) }))
      })
    });
    
    if (res.ok) {
      fetch('/api/ledger/journals').then(r => r.json()).then(setJournals);
      setEntries([
        { book_id: '', amount: '', entity_id: '', project_id: '', phase_id: '', unit_id: '' },
        { book_id: '', amount: '', entity_id: '', project_id: '', phase_id: '', unit_id: '' }
      ]);
      setForm({ ...form, description: '', note: '' });
    } else {
      const err = await res.json();
      alert("Error: " + err.error);
    }
  };

  const addEntryLine = () => setEntries([...entries, { book_id: '', amount: '', entity_id: '', project_id: '', phase_id: '', unit_id: '' }]);
  const removeEntryLine = (idx: number) => {
    const newE = [...entries];
    newE.splice(idx, 1);
    setEntries(newE);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredJournals = journals.filter(j => {
    if (!journalFilterEntity) return true;
    return j.entries.some((e: any) => e.entity_id === journalFilterEntity);
  });

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Financial Ledger Engine</h2>
        <button onClick={handlePrint} className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition print:hidden">
          <Printer className="w-4 h-4" />
          Print / Export PDF
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:hidden">
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h3 className="text-lg font-medium text-slate-800">Post Journal Transaction</h3>
          <p className="text-sm text-slate-500">Record a balanced set of entries (Double-entry principle).</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Context Type</label>
              <input placeholder="e.g. invoice, payment" className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={form.context_type} onChange={e => setForm({...form, context_type: e.target.value})} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
              <input placeholder="Main Description" className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Reference Note (Optional)</label>
              <input placeholder="Invoice #, Check #" className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={form.note} onChange={e => setForm({...form, note: e.target.value})} />
            </div>
          </div>

          <div className="space-y-3 mt-6">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="font-semibold text-slate-700 text-sm">Ledger Lines (Debit &gt; 0, Credit &lt; 0)</span>
              <button type="button" onClick={addEntryLine} className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700 transition">+ Add Line</button>
            </div>
            
            {entries.map((entry, idx) => {
              const selectedProject = projects.find(p => p.id === entry.project_id);
              return (
              <div key={idx} className="flex flex-col gap-2 bg-white p-3 border border-slate-100 rounded-lg shadow-sm">
                <div className="flex flex-wrap md:flex-nowrap gap-3 items-center">
                  <select className="border border-slate-300 p-2 rounded-lg flex-1 min-w-[150px] outline-none" value={entry.book_id} onChange={e => { const newE = [...entries]; newE[idx].book_id = e.target.value; setEntries(newE); }} required>
                    <option value="">Select Account...</option>
                    {books.map(b => <option key={b.id} value={b.id}>{b.name} ({b.type})</option>)}
                  </select>
                  <input type="number" step="0.01" className="border border-slate-300 p-2 rounded-lg w-full md:w-32 outline-none font-mono text-right" placeholder="0.00" value={entry.amount} onChange={e => { const newE = [...entries]; newE[idx].amount = e.target.value; setEntries(newE); }} required />
                  <select className="border border-slate-300 p-2 rounded-lg flex-1 min-w-[150px] outline-none" value={entry.entity_id} onChange={e => { const newE = [...entries]; newE[idx].entity_id = e.target.value; setEntries(newE); }}>
                    <option value="">Entity (Optional)</option>
                    {entities.map(en => <option key={en.id} value={en.id}>{en.name}</option>)}
                  </select>
                  <select className="border border-slate-300 p-2 rounded-lg flex-1 min-w-[150px] outline-none" value={entry.project_id} onChange={e => { const newE = [...entries]; newE[idx].project_id = e.target.value; newE[idx].phase_id = ''; newE[idx].unit_id = ''; setEntries(newE); }}>
                    <option value="">Project (Optional)</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  {entries.length > 2 && (
                    <button type="button" onClick={() => removeEntryLine(idx)} className="text-red-500 hover:text-red-700 font-bold px-2">&times;</button>
                  )}
                </div>
                {entry.project_id && selectedProject && (
                  <div className="flex flex-wrap md:flex-nowrap gap-3 items-center mt-1 pl-2 border-l-2 border-indigo-200">
                    <select className="border border-slate-300 p-1.5 text-sm rounded flex-1 outline-none bg-slate-50" value={entry.phase_id} onChange={e => { const newE = [...entries]; newE[idx].phase_id = e.target.value; setEntries(newE); }}>
                      <option value="">No Phase specific</option>
                      {selectedProject.phases?.map((ph: any) => <option key={ph.id} value={ph.id}>{ph.name} ({ph.phase_type})</option>)}
                    </select>
                    <select className="border border-slate-300 p-1.5 text-sm rounded flex-1 outline-none bg-slate-50" value={entry.unit_id} onChange={e => { const newE = [...entries]; newE[idx].unit_id = e.target.value; setEntries(newE); }}>
                      <option value="">No Unit specific</option>
                      {selectedProject.units?.map((u: any) => <option key={u.id} value={u.id}>{u.unit_code} - {u.unit_type}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )})}
          </div>
          
          <div className="flex justify-between items-center pt-6 border-t border-slate-200 mt-6">
             <div className="text-slate-600 font-mono text-sm bg-slate-100 px-4 py-2 rounded-lg">
               Balance: <span className={Math.abs(totalAmount) > 0.001 ? "text-red-500 font-bold" : "text-green-600 font-bold"}>{totalAmount.toFixed(2)}</span>
             </div>
             <button type="submit" className="bg-slate-900 border border-slate-900 text-white px-8 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition disabled:opacity-50" disabled={Math.abs(totalAmount) > 0.001}>
                Record Transaction
             </button>
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0">
        <div className="flex flex-col md:flex-row justify-between md:items-end mb-6 border-b border-slate-100 pb-4 gap-4 print:border-slate-800 print:mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Journal History</h3>
            <p className="text-sm text-slate-500 print:hidden">Immutable sequence of financial events.</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              className="border border-slate-300 p-2 rounded-lg text-sm bg-white outline-none print:hidden focus:ring-2 focus:ring-indigo-500"
              value={journalFilterEntity}
              onChange={(e) => setJournalFilterEntity(e.target.value)}
            >
              <option value="">All Entities</option>
              {entities.map((en) => (
                <option key={en.id} value={en.id}>{en.name}</option>
              ))}
            </select>
            <div className="hidden print:block text-right text-xs text-slate-500 font-mono">
              Printed: {new Date().toLocaleString()}<br/>
              Organic Financial OS
            </div>
          </div>
        </div>

        {filteredJournals.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center print:hidden">
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              {journals.length === 0 ? "No transactions recorded yet" : "No matching transactions"}
            </h3>
            <p className="text-slate-500 mb-4 text-sm max-w-sm mx-auto">
              {journals.length === 0 
                ? "Scroll up to post your first journal entry." 
                : "Try adjusting your entity filter."}
            </p>
            {journals.length === 0 && (
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition"
              >
                Go to transaction form
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
             {filteredJournals.map(j => (
               <div key={j.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50 print:bg-white print:border-b print:border-t-0 print:border-l-0 print:border-r-0 print:rounded-none">
                 <div className="flex justify-between items-center mb-3">
                   <div>
                     <span className="font-bold text-slate-900 uppercase tracking-wide text-sm">{j.context_type}</span>
                     <span className="text-xs font-mono text-slate-400 ml-3 bg-white px-2 py-0.5 rounded border border-slate-200 print:border-none">ID: {j.id.split('-')[0]}</span>
                   </div>
                   <span className="text-xs text-slate-500 font-mono">{new Date(j.createdAt).toLocaleString()}</span>
                 </div>
                 <p className="text-sm text-slate-700 mb-4 font-medium">{j.description} {j.note && <span className="text-slate-500 font-normal ml-2">({j.note})</span>}</p>
                 
                 <div className="rounded-lg overflow-x-auto border border-slate-200 bg-white print:border-slate-300 print:overflow-visible">
                   <table className="w-full text-sm">
                     <thead className="bg-slate-100 print:bg-slate-50">
                       <tr>
                         <th className="text-left font-semibold text-slate-600 px-4 py-2 border-b border-slate-200">Account</th>
                         <th className="text-left font-semibold text-slate-600 px-4 py-2 border-b border-slate-200">Context</th>
                         <th className="text-right font-semibold text-slate-600 px-4 py-2 border-b border-slate-200">Amount</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                       {j.entries.map((e: any) => (
                         <tr key={e.id} className="hover:bg-slate-50 transition">
                           <td className="px-4 py-2.5 text-slate-800 font-medium">{e.book?.name} <span className="text-xs text-slate-400 ml-1 font-normal">({e.book?.type})</span></td>
                           <td className="px-4 py-2.5 text-slate-500 text-xs text-wrap max-w-[200px]">
                             {[e.entity?.name, e.project?.name].filter(Boolean).join(' • ')}
                           </td>
                           <td className={`px-4 py-2.5 text-right font-mono font-medium ${Number(e.amount) > 0 ? "text-slate-900" : "text-slate-500"}`}>
                             {Number(e.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}
