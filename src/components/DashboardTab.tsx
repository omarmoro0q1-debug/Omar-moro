import React, { useEffect, useState } from 'react';
import { Calendar, Download, TrendingUp, TrendingDown, LayoutTemplate, Briefcase } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export function DashboardTab() {
  const [metrics, setMetrics] = useState<any>({ 
     entityCount: 0, 
     projectCount: 0, 
     totalSystemAssets: 0,
     totalLiabilities: 0,
     totalRevenue: 0,
     chartData: [],
     projectChartData: [],
     projectSummary: { totalValue: 0, totalExpenses: 0, progressPct: 0 }
  });
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [chartView, setChartView] = useState<'classification' | 'project'>('classification');

  const loadData = () => {
    let url = '/api/dashboard';
    const params = new URLSearchParams();
    if (fromDate) params.append('from_date', fromDate);
    if (toDate) params.append('to_date', toDate);
    if (params.toString()) url += `?${params.toString()}`;

    fetch(url)
      .then(res => res.json())
      .then(data => setMetrics(data))
      .catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, [fromDate, toDate]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center print:hidden border-b border-slate-200 pb-4 mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome to ORF-COS</h2>
          <p className="text-slate-600 text-lg">
            Organic Relational Financial Construction Operating System.
          </p>
        </div>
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
          <button onClick={handlePrint} className="flex justify-center items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium transition shadow-sm w-full sm:w-auto print:hidden">
            <Download className="w-4 h-4" /> Download Dashboard Report
          </button>
        </div>
      </div>
      
      {/* Print Header Visible Only on Print */}
      <div className="hidden print:block border-b-2 border-slate-800 pb-4 mb-6">
         <h1 className="text-2xl font-bold">ORF-COS Executive Dashboard Report</h1>
         <p className="text-sm text-slate-500">
           Generated: {new Date().toLocaleString()}
           {fromDate || toDate ? ` | Period: ${fromDate || 'Start'} to ${toDate || 'End'}` : ' | Period: All Time'}
         </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <StatCard title="Total Entities Managed" value={metrics.entityCount?.toString() || '0'} />
        <StatCard title="Active Projects" value={metrics.projectCount?.toString() || '0'} />
        <StatCard 
           title="Total Liabilities" 
           value={`${(metrics.totalLiabilities || 0).toLocaleString(undefined, {minimumFractionDigits: 2})} EGP`}
           trend={metrics.trends?.Liability}
        />
        <StatCard 
           title="Total System Assets" 
           value={`${(metrics.totalSystemAssets || 0).toLocaleString(undefined, {minimumFractionDigits: 2})} EGP`} 
           highlight 
           trend={metrics.trends?.Asset}
           trendValue={metrics.trends?.AssetPct}
        />
      </div>

       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8 print:break-inside-avoid">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
            <div>
               <h3 className="text-lg font-bold text-slate-800">Project Portfolio Summary</h3>
               <p className="text-sm text-slate-500">Aggregated tracking of expected unit values vs realized expenses</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Expected Portfolio Value</p>
                <p className="text-2xl font-bold font-mono text-slate-900">{(metrics.projectSummary?.totalValue || 0).toLocaleString()} EGP</p>
             </div>
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Realized Project Expenses</p>
                <p className="text-2xl font-bold font-mono text-red-600">{(metrics.projectSummary?.totalExpenses || 0).toLocaleString()} EGP</p>
             </div>
             <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100 flex flex-col justify-center">
                <div className="flex justify-between text-sm font-semibold text-indigo-900 mb-2">
                   <span>Overall Progress (Cost ratio)</span>
                   <span>{metrics.projectSummary?.progressPct || 0}%</span>
                </div>
                <div className="w-full bg-indigo-200 rounded-full h-2">
                   <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${metrics.projectSummary?.progressPct || 0}%` }}></div>
                </div>
             </div>
          </div>
       </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 print:block">
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:mb-8 print:break-inside-avoid">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Macro Financial Distribution</h3>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie 
                        data={metrics.chartData?.filter((d: any) => d.value > 0) || []} 
                        cx="50%" cy="50%" 
                        innerRadius={60} outerRadius={100} 
                        paddingAngle={5} dataKey="value"
                     >
                        {metrics.chartData?.filter((d: any) => d.value > 0).map((entry: any, index: number) => (
                           <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                     </Pie>
                     <Tooltip formatter={(value: number) => `${value.toLocaleString()} EGP`} />
                  </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
               {metrics.chartData?.map((d: any, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                     <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.fill}}></div>
                     {d.name}
                  </div>
               ))}
            </div>
         </div>

         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm print:break-inside-avoid">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-lg font-bold text-slate-800">
                 {chartView === 'classification' ? 'Financial Balance Overview' : 'Project Performance'}
               </h3>
               <div className="flex bg-slate-100 rounded-lg p-1 print:hidden">
                  <button 
                    onClick={() => setChartView('classification')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-2 transition ${chartView === 'classification' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <LayoutTemplate className="w-3 h-3" /> Types
                  </button>
                  <button 
                    onClick={() => setChartView('project')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-2 transition ${chartView === 'project' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Briefcase className="w-3 h-3" /> Projects
                  </button>
               </div>
            </div>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  {chartView === 'classification' ? (
                     <BarChart data={metrics.chartData || []}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B'}} tickFormatter={(value) => `${value} EGP`} />
                        <Tooltip formatter={(value: number) => `${value.toLocaleString()} EGP`} cursor={{fill: '#F1F5F9'}} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                           {metrics.chartData?.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                           ))}
                        </Bar>
                     </BarChart>
                  ) : (
                     <BarChart data={metrics.projectChartData || []}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B'}} tickFormatter={(value) => `${value} EGP`} />
                        <Tooltip formatter={(value: number) => `${value.toLocaleString()} EGP`} cursor={{fill: '#F1F5F9'}} />
                        <Bar dataKey="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Expense" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                     </BarChart>
                  )}
               </ResponsiveContainer>
            </div>
         </div>
      </div>

    </div>
  );
}

function StatCard({ title, value, highlight = false, trend, trendValue }: { title: string, value: string, highlight?: boolean, trend?: 'up'|'down', trendValue?: string }) {
  return (
    <div className={`p-6 rounded-xl border shadow-sm flex flex-col gap-2 print:border-slate-300 print:shadow-none ${highlight ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-200'}`}>
      <div className="flex justify-between items-start">
        <h3 className={`text-sm font-semibold uppercase tracking-wide ${highlight ? 'text-indigo-700' : 'text-slate-500'}`}>{title}</h3>
        {trend && (
           <span className={`flex items-center gap-1 text-xs font-semibold ${trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
             {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
             {trendValue && `${trendValue}%`}
           </span>
        )}
      </div>
      <div className={`text-3xl font-bold font-mono tracking-tight ${highlight ? 'text-indigo-900' : 'text-slate-900'}`}>{value}</div>
    </div>
  );
}
