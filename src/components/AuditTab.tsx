import React from 'react';
import { ShieldCheck, Activity } from "lucide-react";

export function AuditTab() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-slate-900">System Audit Logs</h2>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-lg overflow-hidden text-slate-300 animate-in fade-in">
         <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
            <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-slate-400">
               <Activity className="w-4 h-4 text-emerald-500" />
               Real-time Event Stream
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               Live
            </div>
         </div>
         <div className="p-6 font-mono text-sm space-y-3 h-[500px] overflow-y-auto">
             <div className="flex gap-4">
                <span className="text-slate-500">[2023-11-10 14:32:00]</span>
                <span className="text-emerald-400">AUTH</span>
                <span className="text-slate-300">System initialized. Root administrator logged in.</span>
             </div>
             <div className="flex gap-4">
                <span className="text-slate-500">[2023-11-10 14:32:05]</span>
                <span className="text-indigo-400">HTTP</span>
                <span className="text-slate-300">GET /api/dashboard - 200 OK</span>
             </div>
             <div className="flex gap-4">
                <span className="text-slate-500">[2023-11-10 14:32:12]</span>
                <span className="text-orange-400">SYSTEM</span>
                <span className="text-slate-300">Idempotency store synchronized successfully.</span>
             </div>
         </div>
      </div>
    </div>
  );
}
