
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Transaction, RiskLevel } from '../types';

interface AdminDashboardProps {
  transactions: Transaction[];
  onLogout?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ transactions, onLogout }) => {
  const stats = useMemo(() => {
    const total = transactions.length;
    const fraud = transactions.filter(t => t.status === 'FRAUD').length;
    const safe = total - fraud;
    const highRisk = transactions.filter(t => t.riskLevel === RiskLevel.HIGH).length;
    
    return { total, fraud, safe, highRisk };
  }, [transactions]);

  const pieData = [
    { name: 'Safe', value: stats.safe, color: '#10b981' },
    { name: 'Fraud', value: stats.fraud, color: '#ef4444' }
  ];

  const recentData = transactions.slice(0, 10).map(t => ({
    name: t.id.split('-')[1],
    amount: t.amount,
    prob: t.probability * 100
  }));

  return (
    <div className="flex-grow px-6 py-12 max-w-7xl mx-auto w-full space-y-12 animate-scale-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase">Command Center</h2>
          <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">DeepSense XAI Engine Analysis & Audit Logs</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="px-6 py-3 bg-slate-800 text-slate-300 rounded-2xl border border-slate-700 hover:bg-slate-700 transition-all text-xs font-black uppercase tracking-widest">Generate Report</button>
          <button 
            onClick={onLogout}
            className="px-6 py-3 bg-red-600/10 text-red-500 border border-red-500/20 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-xl shadow-red-600/5"
          >
            Terminal Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Volume', value: stats.total, sub: 'All Scanned Events', color: 'blue' },
          { label: 'Fraud Intercepts', value: stats.fraud, sub: 'Intercepted Threats', color: 'red' },
          { label: 'Healthy Volume', value: stats.safe, sub: 'Authorized Sessions', color: 'emerald' },
          { label: 'Critical Alerts', value: stats.highRisk, sub: 'Manual Review Needed', color: 'yellow' }
        ].map((item, i) => (
          <div key={i} className={`glass-panel p-8 rounded-[2.5rem] shadow-2xl border-l-4 border-${item.color}-500`}>
            <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-2">{item.label}</p>
            <p className="text-4xl font-black text-white tracking-tighter">{item.value}</p>
            <p className="text-[9px] text-slate-500 font-bold mt-2 uppercase tracking-widest">{item.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel rounded-[3rem] p-10 shadow-2xl">
          <h3 className="text-xl font-black text-white mb-8 uppercase tracking-tighter flex items-center">
            <span className="w-2 h-6 bg-blue-500 rounded mr-4"></span>
            Real-time Threat Probability
          </h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '20px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                  itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 'bold' }}
                />
                <Bar dataKey="prob" name="Fraud %" radius={[10, 10, 0, 0]} barSize={40}>
                  {recentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.prob > 60 ? '#ef4444' : '#3b82f6'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-[3rem] p-10 flex flex-col items-center justify-center shadow-2xl">
          <h3 className="text-xl font-black text-white mb-10 uppercase tracking-tighter w-full text-center">
             Audit Distribution
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-8 mt-6 w-full text-center">
             <div>
               <p className="text-[10px] font-black text-emerald-500 uppercase">Authorized</p>
               <p className="text-2xl font-black text-white">{stats.safe}</p>
             </div>
             <div>
               <p className="text-[10px] font-black text-red-500 uppercase">Intercepted</p>
               <p className="text-2xl font-black text-white">{stats.fraud}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-[3rem] overflow-hidden shadow-2xl border border-white/5">
        <div className="p-10 border-b border-white/5 bg-slate-900/40">
          <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Unified Security Logs</h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-slate-950/60 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">
              <tr>
                <th className="px-10 py-6">Trace ID</th>
                <th className="px-4 py-6">Value (INR)</th>
                <th className="px-4 py-6">Status</th>
                <th className="px-4 py-6">Confidence</th>
                <th className="px-4 py-6">XAI Flags</th>
                <th className="px-10 py-6 text-right">Terminal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-10 py-6">
                    <span className="font-mono text-[11px] text-slate-500 group-hover:text-slate-300 transition-colors">{t.id}</span>
                  </td>
                  <td className="px-4 py-6 font-black text-white text-sm">₹{t.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${t.status === 'SAFE' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'bg-red-500/10 text-red-500 border border-red-500/20 shadow-lg shadow-red-500/5'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-6 font-mono text-xs text-slate-500">{(t.probability * 100).toFixed(1)}%</td>
                  <td className="px-4 py-6">
                    <div className="flex flex-wrap gap-2 max-w-xs">
                      {t.explanation?.redFlags.slice(0, 1).map((flag, idx) => (
                        <span key={idx} className="bg-slate-900 border border-white/5 text-[9px] px-2 py-1 rounded-lg text-slate-400 font-bold uppercase tracking-tighter">{flag}</span>
                      ))}
                      {(t.explanation?.redFlags.length || 0) > 1 && <span className="text-[9px] text-slate-600 font-bold">+{t.explanation!.redFlags.length - 1} MORE</span>}
                    </div>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <button className="text-blue-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors">Audit Node</button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-10 py-20 text-center text-slate-600 font-black uppercase tracking-[0.4em] text-xs opacity-50">Zero Telemetry Records Found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
