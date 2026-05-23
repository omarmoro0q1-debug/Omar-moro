import React, { useEffect, useState } from 'react';
import { Users, Plus, Save, Search, Download } from "lucide-react";

export function EntitiesTab() {
  const [entities, setEntities] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', national_id: '', entity_code: '', type: 'partner' });

  // Filtering state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  useEffect(() => {
    fetch('/api/entities').then(r => r.json()).then(setEntities);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/entities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ name: '', phone: '', national_id: '', entity_code: '', type: 'partner' });
      setShowForm(false);
      fetch('/api/entities').then(r => r.json()).then(setEntities);
    } else {
      alert("Error saving entity.");
    }
  };

  const handlePrint = () => window.print();

  const exportToCSV = () => {
    if (filteredEntities.length === 0) return;
    
    const headers = ["Code", "Name", "Type", "National ID", "Trust Level", "Phone", "Email", "Address"];
    const rows = filteredEntities.map(e => [
      e.entity_code,
      e.name,
      e.type,
      e.national_id || "",
      e.trust_level || "",
      e.phone || "",
      e.email || "",
      e.address || ""
    ]);
    
    // Create CSV string
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `entities_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEntities = entities.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.entity_code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'All' || e.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-slate-900">Entities Directory</h2>
        <div className="flex gap-3">
          <button onClick={exportToCSV} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition shadow-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={handlePrint} className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition shadow-sm">Print / PDF</button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition shadow-sm">
            <Plus className="w-4 h-4" /> New Entity
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:hidden animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Register New Entity</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Entity Name</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Entity Code / Alias</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-mono" value={form.entity_code} onChange={e => setForm({...form, entity_code: e.target.value})} required />
            </div>
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Type Classification</label>
               <select className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                 <option value="partner">Partner (شريك)</option>
                 <option value="contractor">Contractor (مقاول)</option>
                 <option value="supplier">Supplier (مورد)</option>
                 <option value="customer">Customer (عميل)</option>
               </select>
            </div>
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">National ID / Registry</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.national_id} onChange={e => setForm({...form, national_id: e.target.value})} />
            </div>
            <div className="md:col-span-2 flex justify-end mt-2">
               <button type="submit" className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition">
                 <Save className="w-4 h-4" /> Save Entity
               </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-4 print:hidden">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by entity name or code..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          />
        </div>
        <div className="sm:w-64">
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full border border-slate-300 py-2 px-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            <option value="All">All Types</option>
            <option value="partner">Partner</option>
            <option value="contractor">Contractor</option>
            <option value="supplier">Supplier</option>
            <option value="customer">Customer</option>
          </select>
        </div>
      </div>

      {filteredEntities.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center print:hidden">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-slate-900 mb-1">
            {entities.length === 0 ? "No entities registered" : "No matching entities"}
          </h3>
          <p className="text-slate-500 mb-4 text-sm max-w-sm mx-auto">
            {entities.length === 0 
              ? "Get started by adding partners, contractors, or customers to your directory." 
              : "Try adjusting your search criteria."}
          </p>
          {entities.length === 0 && (
            <button 
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition"
            >
              <Plus className="w-4 h-4" /> Add First Entity
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Card View for Mobile */}
          <div className="grid grid-cols-1 md:hidden gap-4 mt-4 print:hidden">
            {filteredEntities.map((e) => (
              <div key={e.id} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-slate-900">{e.name}</h4>
                    <p className="font-mono text-xs text-slate-500 mt-0.5">{e.entity_code}</p>
                  </div>
                  <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs uppercase tracking-wide">{e.type}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1.5 text-emerald-700 text-xs font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {e.status}
                  </span>
                  <span className="font-mono text-slate-500 text-xs text-right">Trust: {e.trust_level}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Table View for Desktop (and Print) */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto print:block print:border-none print:shadow-none print:overflow-visible">
            <div className="hidden print:block border-b-2 border-slate-800 pb-4 mb-4 pt-4 px-4">
                <h1 className="text-2xl font-bold">Registered Entities</h1>
                <p className="text-sm text-slate-500">Master Directory</p>
            </div>
            <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 print:bg-white print:border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Code</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Name</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Type</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Status</th>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Trust Lvl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntities.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3 font-mono font-medium text-slate-700">{e.entity_code}</td>
                      <td className="px-6 py-3 font-semibold text-slate-900">{e.name}</td>
                      <td className="px-6 py-3">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs uppercase tracking-wide">{e.type}</span>
                      </td>
                      <td className="px-6 py-3">
                          <span className="flex items-center gap-1.5 text-emerald-700 text-xs font-medium">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {e.status}
                          </span>
                      </td>
                      <td className="px-6 py-3 font-mono text-slate-500">{e.trust_level}</td>
                    </tr>
                  ))}
                </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
