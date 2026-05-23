import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Database, 
  Server, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Lock 
} from "lucide-react";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  entity: string;
  entity_id: string;
  before: string | null;
  after: string | null;
}

interface VerificationReport {
  verifiedAt: string;
  balanced: boolean;
  issues: string[];
  metrics: {
    totalJournalEntries: number;
    unbalancedJournalsCount: number;
    totalBooksCount: number;
    totalBooksMismatch: number;
    globalSum: number;
  };
}

export function AuditTab() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  
  // Verification State
  const [report, setReport] = useState<VerificationReport | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Expand states for detailed JSON diff views
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  useEffect(() => {
    loadAuditLogs();
    runVerification();
  }, []);

  const loadAuditLogs = () => {
    setIsLoadingLogs(true);
    fetch('/api/audit-logs')
      .then(r => r.json())
      .then(data => {
        setLogs(Array.isArray(data) ? data : []);
      })
      .catch(err => console.error("Error fetching audit logs:", err))
      .finally(() => setIsLoadingLogs(false));
  };

  const runVerification = () => {
    setIsVerifying(true);
    fetch('/api/audit/verify')
      .then(r => r.json())
      .then(data => {
        setReport(data);
      })
      .catch(err => console.error("Error executing system verification:", err))
      .finally(() => setIsVerifying(false));
  };

  const toggleDiff = (id: string) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Header section with Shield Badge */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <div className="bg-indigo-50 p-1 rounded-md text-indigo-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest font-mono">Ledger Cryptography</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-950 mt-1 tracking-tight">Financial Forensic Auditing</h2>
          <p className="text-sm text-slate-500">Immutable event stream validation and real-time ledger balance verifier.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={loadAuditLogs}
            disabled={isLoadingLogs}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            <RefreshCw className={`w-4 h-4 text-slate-500 ${isLoadingLogs ? 'animate-spin' : ''}`} /> Get Event Feed
          </button>
          <button 
            onClick={runVerification}
            disabled={isVerifying}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-md shadow-slate-100"
          >
            <Lock className={`w-4 h-4 text-indigo-400 ${isVerifying ? 'animate-spin' : ''}`} /> Run Integrity Scan
          </button>
        </div>
      </div>

      {/* Verification dashboard status board */}
      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {/* Main Status Badge */}
          <div className={`col-span-1 p-6 rounded-xl border flex flex-col justify-between ${
            report.balanced 
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' 
              : 'bg-red-50/70 border-red-200 text-red-950'
          }`}>
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold uppercase tracking-wider font-mono opacity-80">Security Assessment</span>
                <Server className={`w-5 h-5 ${report.balanced ? 'text-emerald-600' : 'text-red-600'}`} />
              </div>
              <h3 className="text-4xl font-black font-mono tracking-tight flex items-baseline gap-1">
                {report.balanced ? "SECURE" : "INTEGRITY WARNING"}
              </h3>
              <p className="text-sm font-medium mt-1.5 opacity-90 max-w-xs">
                {report.balanced 
                  ? "Every double-entry transaction perfectly balances debits vs credits. State synchronization is flawless."
                  : "Double-entry rules breached or ledger cache differences detected. Review discrepancies immediately."}
              </p>
            </div>
            
            <div className="mt-8 pt-4 border-t border-slate-200/40 flex items-center justify-between text-xs font-mono">
              <span className="flex items-center gap-1.5 font-bold">
                <span className={`w-2 h-2 rounded-full ${report.balanced ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`}></span>
                {report.balanced ? "COMPLIANT WITH GAAP" : "STATE CORRUPTED"}
              </span>
              <span className="opacity-70 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {new Date(report.verifiedAt).toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Core double entries check */}
          <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Ledger Node Health</span>
              <h4 className="text-md font-bold text-slate-800 tracking-tight mt-1 mb-4">Prism Mathematical Auditing</h4>
              <div className="space-y-3.5 font-mono text-xs">
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                  <span className="text-slate-500 font-medium">Global Sum Gap</span>
                  <span className={`font-bold ${Math.abs(report.metrics.globalSum) < 0.001 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {report.metrics.globalSum.toFixed(4)} EGP
                  </span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                  <span className="text-slate-500 font-medium">Unbalanced Journals</span>
                  <span className={`font-bold ${report.metrics.unbalancedJournalsCount === 0 ? 'text-slate-700' : 'text-red-600 font-extrabold'}`}>
                    {report.metrics.unbalancedJournalsCount}
                  </span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                  <span className="text-slate-500 font-medium">Chart books processed</span>
                  <span className="font-bold text-slate-800">{report.metrics.totalBooksCount} Standard books</span>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-4">
              All money computations strictly follow decimal/NUMERIC mapping rules. No floating points.
            </div>
          </div>

          {/* Issues Logger List */}
          <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[280px]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Audit Errors ({report.issues.length})</span>
            <h4 className="text-md font-bold text-slate-800 mt-1 mb-3">Live Discrepancy Log</h4>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {report.issues.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2 opacity-80" />
                  <p className="text-xs text-slate-500 font-medium font-mono">Zero discrepancies. Integrity is fully intact.</p>
                </div>
              ) : (
                report.issues.map((issue, idx) => (
                  <div key={idx} className="bg-red-50 border border-red-100 text-red-800 text-[11px] font-mono leading-relaxed p-2.5 rounded flex items-start gap-1.5">
                    <XCircle className="w-3.5 h-3.5 text-red-600 mt-0.5 shrink-0" />
                    <span>{issue}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Real-time Event Stream Term-styled area */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden text-slate-300 animate-in fade-in duration-300">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-slate-400">
            <Activity className="w-4 h-4 text-indigo-400" />
            Audit Ledger Append-only Event Log
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className={`w-2 h-2 rounded-full ${isLoadingLogs ? 'bg-indigo-500' : 'bg-emerald-500 animate-pulse'}`}></div>
            {isLoadingLogs ? 'Loading feed...' : 'Ready'}
          </div>
        </div>

        {/* Console Content */}
        <div className="h-[430px] overflow-y-auto font-mono text-xs p-6 space-y-4 divide-y divide-slate-850">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 italic">
               <Database className="w-10 h-10 mb-2.5 text-slate-700" />
               No audit entries detected. Create assets, projects, or list partners to see live feeds.
            </div>
          ) : (
            logs.map((log) => {
              const itemExpanded = expandedLogId === log.id;
              return (
                <div key={log.id} className="pt-3.5 first:pt-0 flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-baseline flex-wrap gap-2 text-slate-400">
                      <span className="text-slate-500">[{new Date(log.timestamp).toISOString().replace('T', ' ').slice(0, 19)}]</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.action === 'POST_TRANSACTION' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400' :
                        log.action.includes('CREATE') ? 'bg-indigo-950 border border-indigo-800 text-indigo-400' :
                        'bg-slate-800 border border-slate-700 text-slate-300'
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-slate-100 font-semibold">{log.entity}</span>
                      <span className="text-slate-500 text-[10px]">ID: {log.id.slice(0, 8)}...</span>
                    </div>

                    {/* Diff trigger */}
                    {(log.before || log.after) && (
                      <button 
                        onClick={() => toggleDiff(log.id)}
                        className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-bold hover:text-indigo-300 transition shrink-0"
                      >
                        {itemExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        {itemExpanded ? "Collapse Schema" : "Inspect State JSON"}
                      </button>
                    )}
                  </div>

                  {/* Render collapsible DIFF block */}
                  {itemExpanded && (
                    <div className="mt-2.5 p-4 bg-slate-950 border border-slate-850 rounded-lg text-indigo-200/90 font-mono text-[11px] grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-200 overflow-x-auto">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 border-b border-wrap-850 pb-1">Pre-Update Ledger State (Before)</div>
                        {log.before ? (
                          <pre className="whitespace-pre-wrap">{JSON.stringify(JSON.parse(log.before), null, 2)}</pre>
                        ) : (
                          <span className="italic text-slate-600">NULL (First Provision event)</span>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 border-b border-wrap-850 pb-1">Resulting Ledger State (After)</div>
                        {log.after ? (
                          <pre className="whitespace-pre-wrap">{JSON.stringify(JSON.parse(log.after), null, 2)}</pre>
                        ) : (
                          <span className="italic text-slate-600">NULL (Record deleted)</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
