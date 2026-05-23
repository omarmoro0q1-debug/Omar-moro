import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Plus, 
  Save, 
  Search, 
  Download, 
  FileSpreadsheet, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Upload, 
  AlertCircle, 
  CheckCircle2, 
  X 
} from "lucide-react";

export function EntitiesTab() {
  const [entities, setEntities] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', national_id: '', entity_code: '', type: 'partner' });
  
  // Batch Import state
  const [batchJson, setBatchJson] = useState('');
  const [batchError, setBatchError] = useState('');
  const [batchSuccess, setBatchSuccess] = useState('');
  const [isSubmitBatch, setIsSubmitBatch] = useState(false);

  // Filtering state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  // Sorting state
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = () => {
    fetch('/api/entities')
      .then(r => r.json())
      .then(setEntities)
      .catch(err => console.error("Error loading entities:", err));
  };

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
      fetchEntities();
    } else {
      const data = await res.json();
      alert(data.error || "Error saving entity.");
    }
  };

  const handleBatchSubmit = async () => {
    setBatchError('');
    setBatchSuccess('');
    setIsSubmitBatch(true);

    try {
      const parsed = JSON.parse(batchJson);
      if (!Array.isArray(parsed)) {
        throw new Error("Invalid payload: Data must be a JSON array of entities.");
      }

      const res = await fetch('/api/entities/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed importing batch payload.");
      }

      setBatchSuccess(`Successfully imported ${data.count} entities into the master directory.`);
      setBatchJson('');
      fetchEntities();
    } catch (err: any) {
      setBatchError(err.message || "Invalid JSON syntax. Ensure keys use double quotes.");
    } finally {
      setIsSubmitBatch(false);
    }
  };

  const handlePrint = () => window.print();

  const exportToCSV = () => {
    if (sortedAndFiltered.length === 0) return;
    
    const headers = ["Code", "Name", "Type", "National ID", "Trust Level", "Phone"];
    const rows = sortedAndFiltered.map(e => [
      e.entity_code,
      e.name,
      e.type,
      e.national_id || "",
      e.trust_level || "0",
      e.phone || ""
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `entities_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    if (sortedAndFiltered.length === 0) return;
    
    let rowsXml = "";
    sortedAndFiltered.forEach(e => {
      rowsXml += `
      <Row ss:Height="18">
        <Cell><Data ss:Type="String">${e.entity_code || ""}</Data></Cell>
        <Cell><Data ss:Type="String">${e.name || ""}</Data></Cell>
        <Cell><Data ss:Type="String">${e.type || ""}</Data></Cell>
        <Cell><Data ss:Type="String">${e.status || ""}</Data></Cell>
        <Cell><Data ss:Type="Number">${e.trust_level || 0}</Data></Cell>
        <Cell><Data ss:Type="String">${e.phone || ""}</Data></Cell>
      </Row>`;
    });

    const xmlTemplate = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  <DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">
    <Author>ORF-COS System</Author>
    <Created>${new Date().toISOString()}</Created>
  </DocumentProperties>
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Bottom"/>
      <Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#1E293B"/>
    </Style>
    <Style ss:ID="Header">
      <Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#4F46E5" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Entities_Master">
    <Table ss:DefaultRowHeight="18">
      <Column ss:Width="100"/>
      <Column ss:Width="200"/>
      <Column ss:Width="110"/>
      <Column ss:Width="80"/>
      <Column ss:Width="80"/>
      <Column ss:Width="120"/>
      <Row ss:Height="26" ss:StyleID="Header">
        <Cell><Data ss:Type="String">Entity Code</Data></Cell>
        <Cell><Data ss:Type="String">Entity Name</Data></Cell>
        <Cell><Data ss:Type="String">Classification Type</Data></Cell>
        <Cell><Data ss:Type="String">Status</Data></Cell>
        <Cell><Data ss:Type="String">Trust Level</Data></Cell>
        <Cell><Data ss:Type="String">Phone</Data></Cell>
      </Row>
      ${rowsXml}
    </Table>
  </Worksheet>
</Workbook>`;

    const blob = new Blob([xmlTemplate], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ORF_COS_Entities_Directory_${new Date().toISOString().split("T")[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // 1. Filter
  const filteredEntities = entities.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.entity_code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'All' || e.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  // 2. Sort
  const sortedAndFiltered = [...filteredEntities].sort((a, b) => {
    let aVal = a[sortField] !== undefined ? a[sortField] : '';
    let bVal = b[sortField] !== undefined ? b[sortField] : '';

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = String(bVal).toLowerCase();
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const SortHeader = ({ field, label }: { field: string; label: string }) => {
    const isSorted = sortField === field;
    return (
      <th 
        onClick={() => handleSort(field)} 
        className="px-6 py-4 font-semibold uppercase tracking-wider text-xs text-slate-500 cursor-pointer hover:bg-slate-100 hover:text-slate-800 transition select-none"
      >
        <div className="flex items-center gap-1.5">
          {label}
          {isSorted ? (
            sortDirection === 'asc' ? (
              <ArrowUp className="w-3.5 h-3.5 text-indigo-600" />
            ) : (
              <ArrowDown className="w-3.5 h-3.5 text-indigo-600" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />
          )}
        </div>
      </th>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">Entities Directory</h2>
          <p className="text-sm text-slate-500 mt-1">Manage global actors, JVs, suppliers, buyers, and contractors.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button 
            onClick={() => setShowBatch(!showBatch)} 
            className="flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-200 transition text-sm shadow-sm"
          >
            <Upload className="w-4 h-4 text-slate-500" /> Batch Import
          </button>
          <button 
            onClick={exportToCSV} 
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-50 transition text-sm shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV
          </button>
          <button 
            onClick={exportToExcel} 
            className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-100 transition text-sm shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export Excel
          </button>
          <button 
            onClick={handlePrint} 
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-50 transition text-sm shadow-sm"
          >
            Print Grid
          </button>
          <button 
            onClick={() => { setShowForm(!showForm); if (showBatch) setShowBatch(false); }} 
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition text-sm shadow-lg shadow-indigo-100"
          >
            <Plus className="w-4.5 h-4.5" /> New Entity
          </button>
        </div>
      </div>

      {/* Batch Import block */}
      {showBatch && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl text-slate-300 print:hidden animate-in fade-in slide-in-from-top-4 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Upload className="w-5 h-5 text-indigo-400" />
              <h3 className="text-md font-bold text-white tracking-tight">Batch Actor Quick Loader</h3>
            </div>
            <button onClick={() => setShowBatch(false)} className="text-slate-400 hover:text-white transition">
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Format: Paste a valid JSON array of objects. Required parameters are <code className="text-indigo-300 font-mono">name</code> and <code className="text-indigo-300 font-mono">entity_code</code>.
          </p>
          <div className="relative">
            <textarea 
              className="w-full h-44 bg-slate-950 border border-slate-800 p-4 rounded-lg font-mono text-xs text-indigo-200 outline-none focus:border-indigo-500 transition-all placeholder-slate-600 cursor-text"
              placeholder={`[\n  { "name": "Cairo Finished Bricks Co", "entity_code": "SP-CRB", "type": "supplier", "trust_level": 8 },\n  { "name": "Apex Joint Ventures Ltd", "entity_code": "JV-APX", "type": "partner", "trust_level": 10 }\n]`}
              value={batchJson}
              onChange={e => setBatchJson(e.target.value)}
            />
          </div>

          {batchError && (
            <div className="bg-red-950/50 border border-red-800 p-3.5 rounded-lg flex items-start gap-2.5 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{batchError}</span>
            </div>
          )}

          {batchSuccess && (
            <div className="bg-emerald-950/50 border border-emerald-800 p-3.5 rounded-lg flex items-start gap-2.5 text-emerald-300 text-sm">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{batchSuccess}</span>
            </div>
          )}

          <div className="flex justify-end gap-2.5">
            <button 
              onClick={() => setBatchJson(`[\n  { "name": "Al-Moro Contracting Group", "entity_code": "CN-MOR", "type": "contractor", "trust_level": 9, "phone": "+2012345678" }\n]`)}
              className="text-slate-400 hover:text-white px-4 py-2 text-xs font-semibold rounded-lg hover:bg-slate-850 transition"
            >
              Insert Demodata
            </button>
            <button 
              onClick={handleBatchSubmit} 
              disabled={isSubmitBatch || !batchJson.trim()} 
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {isSubmitBatch ? "Importing..." : "Process Import"}
            </button>
          </div>
        </div>
      )}

      {/* Manual Creation Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xl print:hidden animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-slate-850 mb-4 tracking-tight">Register New Entity Actor</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Entity Name</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-semibold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Arab Contractors Group" required />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Entity Code / Alias <span className="text-slate-400 font-normal">(Unique)</span></label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-mono uppercase" value={form.entity_code} onChange={e => setForm({...form, entity_code: e.target.value})} placeholder="e.g. CN-ARBC" required />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Type Classification</label>
               <select className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-semibold" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                 <option value="partner">Partner (شريك)</option>
                 <option value="contractor">Contractor (مقاول)</option>
                 <option value="supplier">Supplier (مورد)</option>
                 <option value="customer">Customer (عميل)</option>
               </select>
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">National ID / Registry Number</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-mono" value={form.national_id} onChange={e => setForm({...form, national_id: e.target.value})} placeholder="Tax/Registry Card ID" />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Phone Number</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-mono" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+20 1..." />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2.5 mt-2">
               <button type="button" onClick={() => setShowForm(false)} className="border border-slate-200 hover:bg-slate-50 px-5 py-2.5 rounded-lg font-medium transition text-sm">
                 Cancel
               </button>
               <button type="submit" className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-slate-850 transition text-sm">
                 <Save className="w-4 h-4" /> Save Entity
               </button>
            </div>
          </form>
        </div>
      )}

      {/* Query panel */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 print:hidden">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Filter entities by name, code alias or classification keyword..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 bg-white rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm shadow-sm placeholder-slate-400"
          />
        </div>
        <div className="sm:w-64">
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full border border-slate-200 py-2.5 px-3.5 bg-white rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm shadow-sm font-semibold text-slate-700"
          >
            <option value="All">All Classifications</option>
            <option value="partner">Partner (شريك)</option>
            <option value="contractor">Contractor (مقاول)</option>
            <option value="supplier">Supplier (مورد)</option>
            <option value="customer">Customer (عميل)</option>
          </select>
        </div>
      </div>

      {/* Render Table or Branded Empty States */}
      {sortedAndFiltered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center print:hidden flex flex-col items-center justify-center shadow-sm max-w-lg mx-auto overflow-hidden animate-in fade-in transition duration-300">
          {/* Custom Branded Beautiful SVG Illustration instead of plain text */}
          <svg className="w-28 h-28 text-indigo-500 mb-6 shrink-0 opacity-90 animate-bounce" style={{animationDuration: '3s'}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">Digital Vault Empty</h3>
          <p className="text-slate-500 text-sm mt-1.5 mb-6 max-w-xs leading-relaxed">
            {entities.length === 0 
              ? "Establish your construction ecosystem. Register investors, subcontractors, and bulk vendor codes immediately." 
              : "No search matches. Restructure your filter query or register this query as a new operational node."}
          </p>
          
          <button 
            onClick={() => { setShowForm(true); setShowBatch(false); }}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-indigo-100 transition"
          >
            <Plus className="w-4 h-4" /> 
            {entities.length === 0 ? "Provision First Actor" : "Register Unique Actor"}
          </button>
        </div>
      ) : (
        <>
          {/* Card View for Mobile */}
          <div className="grid grid-cols-1 md:hidden gap-4 mt-4 print:hidden">
            {sortedAndFiltered.map((e) => (
              <div key={e.id} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-3 hover:shadow-md transition">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">{e.name}</h4>
                    <span className="font-mono text-xs text-slate-500 uppercase tracking-widest mt-1 inline-block bg-slate-100 px-1.5 py-0.5 rounded">{e.entity_code}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    e.type === 'contractor' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                    e.type === 'partner' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                    e.type === 'supplier' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    'bg-slate-50 text-slate-700 border border-slate-200'
                  }`}>{e.type}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> {e.status}
                  </span>
                  <span className="font-mono text-slate-500 text-xs font-bold text-right bg-slate-50 py-0.5 px-2 rounded">Trust Level: {e.trust_level}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Table View for Desktop (and Print) */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print:block print:border-none print:shadow-none print:overflow-visible">
            <div className="hidden print:block border-b-2 border-slate-800 pb-4 mb-4 pt-4 px-4">
                <h1 className="text-2xl font-bold">ORF-COS Entities Directory</h1>
                <p className="text-sm text-slate-500">Corporate & Financial Actors Listing</p>
            </div>
            <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#FAFBFD] border-b border-slate-200 print:bg-white print:border-slate-800">
                  <tr>
                    <SortHeader field="entity_code" label="Code Alias" />
                    <SortHeader field="name" label="Actor Name" />
                    <SortHeader field="type" label="Classification" />
                    <SortHeader field="status" label="Status" />
                    <SortHeader field="trust_level" label="Trust Level" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedAndFiltered.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/70 transition duration-150">
                      <td className="px-6 py-4 font-mono font-semibold text-indigo-600 text-xs">{e.entity_code}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{e.name}</div>
                        {e.phone && <div className="text-xs font-mono text-slate-400 mt-0.5">{e.phone}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          e.type === 'contractor' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                          e.type === 'partner' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                          e.type === 'supplier' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          'bg-slate-50 text-slate-700 border border-slate-200'
                        }`}>{e.type}</span>
                      </td>
                      <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold leading-none bg-emerald-50/50 px-2 py-1 rounded border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {e.status}
                          </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-700 font-bold">{e.trust_level}</td>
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
