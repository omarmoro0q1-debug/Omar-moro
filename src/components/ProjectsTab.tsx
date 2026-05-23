import React, { useEffect, useState } from 'react';
import { Building2, Plus, Save, ChevronDown, ChevronUp, Layers, Home, Users } from "lucide-react";

export function ProjectsTab() {
  const [projects, setProjects] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', project_type: 'full_dev', location: '' });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Sub-forms state
  const [phaseForm, setPhaseForm] = useState({ name: '', phase_type: 'cost_center' });
  const [unitForm, setUnitForm] = useState({ unit_code: '', unit_type: 'residential', base_price: '' });
  const [roleForm, setRoleForm] = useState({ entity_id: '', role: 'investor', context: '' });
  
  // Entities reference for roles
  const [entities, setEntities] = useState<any[]>([]);

  const loadData = () => {
    fetch('/api/projects').then(r => r.json()).then(setProjects);
    fetch('/api/entities').then(r => r.json()).then(setEntities);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ name: '', project_type: 'full_dev', location: '' });
      setShowForm(false);
      loadData();
    }
  };

  const handleAddPhase = async (project_id: string) => {
    if (!phaseForm.name) return;
    await fetch('/api/phases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...phaseForm, project_id })
    });
    setPhaseForm({ name: '', phase_type: 'cost_center' });
    loadData();
  };

  const handleAddUnit = async (project_id: string) => {
    if (!unitForm.unit_code) return;
    await fetch('/api/units', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...unitForm, project_id })
    });
    setUnitForm({ unit_code: '', unit_type: 'residential', base_price: '' });
    loadData();
  };

  const handleAddRole = async (project_id: string) => {
    if (!roleForm.entity_id) return;
    await fetch('/api/roles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...roleForm, project_id })
    });
    setRoleForm({ entity_id: '', role: 'investor', context: '' });
    loadData();
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-slate-900">Projects & Phases</h2>
        <div className="flex gap-3">
          <button onClick={handlePrint} className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition shadow-sm">Print / Export</button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition shadow-sm">
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:hidden animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Initialize Project</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Project Name</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1">Location</label>
               <input className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
            </div>
            <div className="md:col-span-2">
               <label className="block text-xs font-semibold text-slate-500 mb-1">Project Model</label>
               <select className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500" value={form.project_type} onChange={e => setForm({...form, project_type: e.target.value})}>
                 <option value="full_dev">Full Development (عمارة كاملة)</option>
                 <option value="finishing_only">Finishing Only (تشطيب فقط)</option>
                 <option value="excavation_only">Excavation Only (حفر فقط)</option>
                 <option value="joint_venture">Joint Venture (شراكة)</option>
               </select>
            </div>
            <div className="md:col-span-2 flex justify-end mt-2">
               <button type="submit" className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition">
                 <Save className="w-4 h-4" /> Save Project
               </button>
            </div>
          </form>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center print:hidden">
          <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-slate-900 mb-1">No projects found</h3>
          <p className="text-slate-500 mb-4 text-sm max-w-sm mx-auto">
            Get started by initializing your first real estate development project.
          </p>
          <button 
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition"
          >
            <Plus className="w-4 h-4" /> Initialize Project
          </button>
        </div>
      ) : (
        <>
          {/* Card View for Mobile */}
          <div className="grid grid-cols-1 md:hidden gap-4 print:hidden">
             {projects.map(p => (
               <div key={p.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                 <div 
                   className={`p-4 cursor-pointer transition flex justify-between items-start ${expandedId === p.id ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}
                   onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                 >
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                       <h4 className="font-bold text-slate-900">{p.name}</h4>
                       <span className="font-mono text-[10px] text-slate-400">#{p.id.split('-')[0]}</span>
                     </div>
                     <p className="text-xs text-slate-600 mb-2">{p.location}</p>
                     <div className="flex flex-wrap items-center gap-2">
                       <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] uppercase tracking-wide">{p.project_type.replace('_', ' ')}</span>
                       <span className="flex items-center gap-1.5 text-emerald-700 text-[10px] font-medium">
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {p.status}
                       </span>
                     </div>
                   </div>
                   <button className="text-slate-400 hover:text-indigo-600 transition">
                      {expandedId === p.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                   </button>
                 </div>
                 {expandedId === p.id && (
                    <div className="p-4 bg-slate-50/50 border-t-2 border-indigo-100 space-y-4">
                      {/* Phases Panel */}
                      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 text-sm">
                          <Layers className="w-4 h-4 text-indigo-500" /> Phases
                        </div>
                        <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                          {p.phases?.map((phase: any) => (
                            <div key={phase.id} className="flex flex-col text-xs p-2 bg-slate-50 rounded border border-slate-100 gap-1">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-slate-700">{phase.name}</span>
                                <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded uppercase tracking-wider">{phase.phase_type.replace('_', ' ')}</span>
                              </div>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-[10px] text-slate-500">Current Cost:</span>
                                <span className="font-mono font-semibold text-red-600">
                                  {Number(phase.current_cost || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                </span>
                              </div>
                            </div>
                          ))}
                          {(!p.phases || p.phases.length === 0) && <div className="text-[10px] text-slate-500 text-center py-1">No phases recorded.</div>}
                        </div>
                        <div className="flex flex-col gap-2 text-xs">
                           <div className="flex gap-2">
                             <select className="border border-slate-300 rounded p-1 w-1/2" value={phaseForm.phase_type} onChange={(e) => setPhaseForm({...phaseForm, phase_type: e.target.value})}>
                               <option value="cost_center">Cost Center</option>
                               <option value="milestone">Milestone</option>
                               <option value="operational">Op Phase</option>
                             </select>
                             <input className="border border-slate-300 rounded p-1 flex-1" placeholder="Phase name..." value={phaseForm.name} onChange={e => setPhaseForm({...phaseForm, name: e.target.value})} />
                             <button onClick={() => handleAddPhase(p.id)} className="bg-slate-800 text-white px-2 rounded hover:bg-slate-700"><Plus className="w-3 h-3" /></button>
                           </div>
                        </div>
                      </div>

                      {/* Units Panel */}
                      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 text-sm">
                          <Home className="w-4 h-4 text-emerald-500" /> Units
                        </div>
                        <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                          {p.units?.map((unit: any) => (
                            <div key={unit.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded border border-slate-100">
                              <span className="font-semibold font-mono text-slate-700">{unit.unit_code}</span>
                              <span className="font-medium text-emerald-700">{Number(unit.base_price).toLocaleString()} EGP</span>
                            </div>
                          ))}
                          {(!p.units || p.units.length === 0) && <div className="text-[10px] text-slate-500 text-center py-1">No units registered.</div>}
                        </div>
                        <div className="flex gap-2 text-xs">
                          <input className="border border-slate-300 rounded p-1 w-1/3 placeholder:text-[10px]" placeholder="Code (U-1)" value={unitForm.unit_code} onChange={e => setUnitForm({...unitForm, unit_code: e.target.value})} />
                          <input className="border border-slate-300 rounded p-1 flex-1 placeholder:text-[10px]" type="number" placeholder="Base Price" value={unitForm.base_price} onChange={e => setUnitForm({...unitForm, base_price: e.target.value})} />
                          <button onClick={() => handleAddUnit(p.id)} className="bg-slate-800 text-white px-2 rounded hover:bg-slate-700"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>

                      {/* Roles Panel */}
                      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-2 font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 text-sm">
                          <Users className="w-4 h-4 text-orange-500" /> Participants
                        </div>
                        <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                          {p.roles?.map((r: any) => (
                            <div key={r.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded border border-slate-100">
                              <span className="font-medium text-slate-700 truncate mr-2">{r.entity?.name}</span>
                              <span className="text-[9px] bg-orange-50 text-orange-700 px-1 py-0.5 rounded uppercase tracking-wider whitespace-nowrap">{r.role}</span>
                            </div>
                          ))}
                          {(!p.roles || p.roles.length === 0) && <div className="text-[10px] text-slate-500 text-center py-1">No participants linked.</div>}
                        </div>
                        <div className="flex flex-col gap-2 text-xs">
                          <select className="border border-slate-300 rounded p-1" value={roleForm.entity_id} onChange={(e) => setRoleForm({...roleForm, entity_id: e.target.value})}>
                            <option value="">Select Entity...</option>
                            {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                          </select>
                          <div className="flex gap-2">
                             <select className="border border-slate-300 rounded p-1 flex-1" value={roleForm.role} onChange={(e) => setRoleForm({...roleForm, role: e.target.value})}>
                               <option value="investor">Investor</option>
                               <option value="contractor">Contractor</option>
                               <option value="supplier">Supplier</option>
                             </select>
                             <button disabled={!roleForm.entity_id} onClick={() => handleAddRole(p.id)} className="bg-slate-800 text-white px-2 rounded hover:bg-slate-700 disabled:opacity-50"><Plus className="w-3 h-3" /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                 )}
               </div>
             ))}
          </div>

          {/* Table View for Desktop */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto print:block print:border-none print:shadow-none print:overflow-visible">
             <div className="hidden print:block border-b-2 border-slate-800 pb-4 mb-4 pt-4 px-4">
                <h1 className="text-2xl font-bold">Project Portfolio</h1>
                <p className="text-sm text-slate-500">Active and Archival Projects</p>
             </div>
             <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 print:bg-white print:border-slate-800">
                   <tr>
                     <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Project ID</th>
                     <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Name</th>
                     <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Model & Loc</th>
                     <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Status</th>
                     <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs text-right">Details</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {projects.map(p => (
                     <React.Fragment key={p.id}>
                       <tr className={`hover:bg-slate-50 transition cursor-pointer ${expandedId === p.id ? 'bg-indigo-50/50' : ''}`} onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}>
                         <td className="px-6 py-4 font-mono font-medium text-slate-500 text-xs">{p.id.split('-')[0]}</td>
                         <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                         <td className="px-6 py-4 text-slate-600">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs uppercase tracking-wide mr-2">{p.project_type.replace('_', ' ')}</span>
                            {p.location}
                         </td>
                         <td className="px-6 py-4">
                            <span className="flex items-center gap-1.5 text-emerald-700 text-xs font-medium">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {p.status}
                            </span>
                         </td>
                         <td className="px-6 py-4 text-right">
                            <button className="text-slate-400 hover:text-indigo-600 transition p-1">
                               {expandedId === p.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </button>
                         </td>
                       </tr>
                       {expandedId === p.id && (
                         <tr>
                           <td colSpan={5} className="bg-slate-50/50 border-b-2 border-indigo-100 p-0">
                             <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                               
                               {/* Phases Panel */}
                               <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                                    <Layers className="w-4 h-4 text-indigo-500" /> Phases (Cost Centers)
                                  </div>
                                  <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                                    {p.phases?.map((phase: any) => (
                                      <div key={phase.id} className="flex flex-col text-sm p-2 bg-slate-50 rounded border border-slate-100 gap-1">
                                        <div className="flex justify-between items-center">
                                          <span className="font-medium text-slate-700">{phase.name}</span>
                                          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded uppercase tracking-wider">{phase.phase_type.replace('_', ' ')}</span>
                                        </div>
                                        <div className="flex justify-between items-center mt-1">
                                          <span className="text-xs text-slate-500">Current Cost:</span>
                                          <span className="text-xs font-mono font-semibold text-red-600">
                                            {Number(phase.current_cost || 0).toLocaleString(undefined, {minimumFractionDigits: 2})} EGP
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                    {(!p.phases || p.phases.length === 0) && <div className="text-xs text-slate-500 text-center py-2">No phases recorded.</div>}
                                  </div>
                                  <div className="flex gap-2 text-sm mt-auto">
                                    <select className="border border-slate-300 rounded p-1.5 w-1/3" value={phaseForm.phase_type} onChange={(e) => setPhaseForm({...phaseForm, phase_type: e.target.value})}>
                                      <option value="cost_center">Cost Center</option>
                                      <option value="milestone">Milestone</option>
                                      <option value="operational">Op Phase</option>
                                    </select>
                                    <input className="border border-slate-300 rounded p-1.5 flex-1" placeholder="Phase name..." value={phaseForm.name} onChange={e => setPhaseForm({...phaseForm, name: e.target.value})} />
                                    <button onClick={() => handleAddPhase(p.id)} className="bg-slate-800 text-white px-3 rounded hover:bg-slate-700"><Plus className="w-4 h-4" /></button>
                                  </div>
                               </div>
    
                               {/* Units Panel */}
                               <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                                    <Home className="w-4 h-4 text-emerald-500" /> Real Estate Units
                                  </div>
                                  <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                                    {p.units?.map((unit: any) => (
                                      <div key={unit.id} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded border border-slate-100">
                                        <span className="font-semibold font-mono text-slate-700">{unit.unit_code}</span>
                                        <span className="text-xs font-medium text-emerald-700">{Number(unit.base_price).toLocaleString()} EGP</span>
                                      </div>
                                    ))}
                                    {(!p.units || p.units.length === 0) && <div className="text-xs text-slate-500 text-center py-2">No units registered.</div>}
                                  </div>
                                  <div className="flex gap-2 text-sm mt-auto">
                                    <input className="border border-slate-300 rounded p-1.5 w-1/3 placeholder:text-xs" placeholder="Code (e.g. U-1)" value={unitForm.unit_code} onChange={e => setUnitForm({...unitForm, unit_code: e.target.value})} />
                                    <input className="border border-slate-300 rounded p-1.5 flex-1 placeholder:text-xs" type="number" placeholder="Base Price" value={unitForm.base_price} onChange={e => setUnitForm({...unitForm, base_price: e.target.value})} />
                                    <button onClick={() => handleAddUnit(p.id)} className="bg-slate-800 text-white px-3 rounded hover:bg-slate-700"><Plus className="w-4 h-4" /></button>
                                  </div>
                               </div>
    
                               {/* Roles Panel */}
                               <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                                    <Users className="w-4 h-4 text-orange-500" /> Project Participants
                                  </div>
                                  <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                                    {p.roles?.map((r: any) => (
                                      <div key={r.id} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded border border-slate-100">
                                        <span className="font-medium text-slate-700">{r.entity?.name}</span>
                                        <span className="text-xs bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded uppercase tracking-wider">{r.role}</span>
                                      </div>
                                    ))}
                                    {(!p.roles || p.roles.length === 0) && <div className="text-xs text-slate-500 text-center py-2">No participants linked.</div>}
                                  </div>
                                  <div className="flex gap-2 text-sm mt-auto">
                                    <select className="border border-slate-300 rounded p-1.5 flex-1" value={roleForm.entity_id} onChange={(e) => setRoleForm({...roleForm, entity_id: e.target.value})}>
                                      <option value="">Select Entity...</option>
                                      {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                                    </select>
                                    <select className="border border-slate-300 rounded p-1.5 w-1/3" value={roleForm.role} onChange={(e) => setRoleForm({...roleForm, role: e.target.value})}>
                                      <option value="investor">Investor</option>
                                      <option value="contractor">Contractor</option>
                                      <option value="supplier">Supplier</option>
                                    </select>
                                    <button disabled={!roleForm.entity_id} onClick={() => handleAddRole(p.id)} className="bg-slate-800 text-white px-3 rounded hover:bg-slate-700 disabled:opacity-50"><Plus className="w-4 h-4" /></button>
                                  </div>
                               </div>
                               
                             </div>
                           </td>
                         </tr>
                       )}
                     </React.Fragment>
                   ))}
                </tbody>
             </table>
          </div>
        </>
      )}
    </div>
  );
}
