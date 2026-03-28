import React from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { ShieldAlert, Zap, Layers, RefreshCcw } from 'lucide-react';

const vulnTrends = [
  { name: 'Mon', critical: 4, medium: 24, issues: 40 },
  { name: 'Tue', critical: 3, medium: 13, issues: 30 },
  { name: 'Wed', critical: 2, medium: 38, issues: 20 },
  { name: 'Thu', critical: 5, medium: 39, issues: 27 },
  { name: 'Fri', critical: 1, medium: 48, issues: 18 },
  { name: 'Sat', critical: 0, medium: 38, issues: 23 },
  { name: 'Sun', critical: 2, medium: 43, issues: 34 },
];

const severityDist = [
  { name: 'Critical', value: 12, color: '#EF4444' },
  { name: 'High', value: 24, color: '#F97316' },
  { name: 'Medium', value: 45, color: '#EAB308' },
  { name: 'Low', value: 60, color: '#3B82F6' },
];

const bugCategories = [
  { name: 'SQL Injection', count: 14 },
  { name: 'XSS', count: 22 },
  { name: 'Prototype Pollution', count: 8 },
  { name: 'Auth Bypass', count: 3 },
  { name: 'Dependencies', count: 48 },
];

const Analytics = () => {
  return (
    <div className="max-w-7xl mx-auto w-full pb-10 space-y-6">
      
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-3xl font-bold text-white font-[Space_Grotesk]">Security Analytics</h2>
            <p className="text-slate-400 font-medium text-sm mt-1">Real-time overview of your autonomous security posture.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { title: 'Total Scans', value: '1,492', icon: <RefreshCcw/>, color: 'blue' },
           { title: 'Vulnerabilities', value: '141', icon: <ShieldAlert/>, color: 'red' },
           { title: 'AI Fixes Applied', value: '1,204', icon: <Zap/>, color: 'emerald' },
           { title: 'Success Rate', value: '98.5%', icon: <Layers/>, color: 'purple' },
         ].map((stat, i) => (
           <motion.div 
             key={i}
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: i * 0.1 }}
             className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden group"
           >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-${stat.color}-500/10 rounded-full blur-[40px] pointer-events-none group-hover:bg-${stat.color}-500/20 transition-all`}></div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-${stat.color}-400 bg-${stat.color}-500/10 mb-4`}>
                 {stat.icon}
              </div>
              <div className="text-3xl font-bold font-mono text-white tracking-tight">{stat.value}</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.title}</div>
           </motion.div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Trends Graph */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5"
        >
          <h3 className="text-lg font-bold text-white mb-6 font-[Space_Grotesk]">Vulnerability Trends Over Time</h3>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={vulnTrends} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="issues" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorIssues)" />
                  <Area type="monotone" dataKey="critical" stroke="#EF4444" strokeWidth={2} fillOpacity={0} />
               </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Severity Distribution Pie */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center"
        >
          <h3 className="text-lg font-bold text-white mb-4 self-start font-[Space_Grotesk]">Severity Distribution</h3>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityDist} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {severityDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full grid grid-cols-2 gap-4 mt-2">
             {severityDist.map((s, i) => (
               <div key={i} className="flex items-center gap-2 text-sm text-slate-300 font-medium">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }}></div>
                  {s.name} <span className="text-slate-500 font-mono ml-auto">{s.value}</span>
               </div>
             ))}
          </div>
        </motion.div>

        {/* Bug Categories Bar Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-3 glass-panel p-6 rounded-2xl border border-white/5"
        >
          <h3 className="text-lg font-bold text-white mb-6 font-[Space_Grotesk]">Top Bug Categories</h3>
          <div className="w-full h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bugCategories} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '8px' }} cursor={{ fill: 'transparent' }}/>
                <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Analytics;