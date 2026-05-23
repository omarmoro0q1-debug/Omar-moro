import React, { useEffect, useState } from 'react';
import { BookMarked, Plus, Save } from "lucide-react";

export function ChartOfAccountsTab() {
  const [books, setBooks] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Asset' });

  useEffect(() => {
    fetch('/api/books').then(r => r.json()).then(setBooks);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ name: '', type: 'Asset' });
      setShowForm(false);
      fetch('/api/books').then(r => r.json()).then(setBooks);
    } else {
      alert("Error saving account.");
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-slate-900">Chart of Accounts (COA)</h2>
        <div className="flex gap-3">
          <button onClick={handlePrint} className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition shadow-sm">Print / Export</button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition shadow-sm">
            <Plus className="w-4 h-4" /> New Account
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:hidden animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Register New Account (Book)</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Account Name</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Account Type Classification</label>
               <select className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                 <option value="Asset">Asset (أصول)</option>
                 <option value="Liability">Liability (خصوم / التزامات)</option>
                 <option value="Equity">Equity (حقوق ملكية)</option>
                 <option value="Revenue">Revenue (إيرادات)</option>
                 <option value="Expense">Expense (مصروفات)</option>
               </select>
            </div>
            <div className="md:col-span-2 flex justify-end mt-2">
               <button type="submit" className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition">
                 <Save className="w-4 h-4" /> Save Account
               </button>
            </div>
          </form>
        </div>
      )}

       {books.length === 0 ? (
         <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center print:hidden">
           <BookMarked className="w-12 h-12 text-slate-400 mx-auto mb-3" />
           <h3 className="text-lg font-medium text-slate-900 mb-1">No accounts initialized</h3>
           <p className="text-slate-500 mb-4 text-sm max-w-sm mx-auto">
             Get started by setting up the chart of accounts for your ledger system.
           </p>
           <button 
             onClick={() => setShowForm(true)}
             className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition"
           >
             <Plus className="w-4 h-4" /> New Account
           </button>
         </div>
       ) : (
         <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto print:border-none print:shadow-none print:overflow-visible">
            <div className="hidden print:block border-b-2 border-slate-800 pb-4 mb-4 pt-4 px-4">
               <h1 className="text-2xl font-bold">Chart of Accounts</h1>
               <p className="text-sm text-slate-500">Master Directory of all Ledger Books</p>
            </div>
            <table className="w-full text-sm text-left">
               <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 print:bg-white print:border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Account ID</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Account Name</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Classification</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs text-right">Current Balance</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  {books.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3 font-mono font-medium text-slate-500 text-xs">{b.id.split('-')[0]}</td>
                      <td className="px-6 py-3 font-semibold text-slate-900">{b.name}</td>
                      <td className="px-6 py-3">
                         <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs uppercase tracking-wide">{b.type}</span>
                      </td>
                      <td className={`px-6 py-3 font-mono font-medium text-right ${Number(b.balance) < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                         {Number(b.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })} EGP
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
       )}
    </div>
  );
}
