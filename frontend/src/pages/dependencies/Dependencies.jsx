import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PackageSearch, ArrowUpCircle, Component, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dependencies = () => {
  const [deps, setDeps] = useState([
    { id: 1, package: 'lodash', version: '^4.17.15', vuln: 'Prototype Pollution', fix: '4.17.21', status: 'critical', upgraded: false },
    { id: 2, package: 'axios', version: '0.19.2', vuln: 'SSRF', fix: '0.21.1', status: 'high', upgraded: false },
    { id: 3, package: 'react-scripts', version: '4.0.3', vuln: 'Regular Expression Denial of Service', fix: '5.0.0', status: 'medium', upgraded: false },
    { id: 4, package: 'nth-check', version: '1.0.2', vuln: 'Code Injection', fix: '2.0.1', status: 'critical', upgraded: false },
  ]);

  const handleUpgrade = (id) => {
    setDeps(deps.map(dep => dep.id === id ? { ...dep, upgraded: true, version: dep.fix, status: 'safe', vuln: 'Patched' } : dep));
  };

  const getStatusColor = (s) => {
    switch (s) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'safe': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full pb-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold font-[Space_Grotesk] tracking-tight text-white mb-1">Dependency Scanner</h2>
          <p className="text-slate-400 font-medium text-sm">Automatically upgrade outdated or vulnerable NPM/Pip packages.</p>
        </div>
        <Link to="/scan">
          <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all hover:scale-105">
            <PackageSearch size={18} /> Rescan Project
          </button>
        </Link>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/5 relative z-10 w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#111827] text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5">
                <th className="px-6 py-5">Package</th>
                <th className="px-6 py-5">Version</th>
                <th className="px-6 py-5">Vulnerability</th>
                <th className="px-6 py-5">Suggested Fix</th>
                <th className="px-6 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-sm">
              {deps.map((dep, idx) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={dep.id} 
                  className={`transition-colors group bg-transparent relative ${dep.upgraded ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : 'hover:bg-blue-900/10'}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-white font-bold flex items-center gap-2">
                    <Component size={14} className="text-blue-500" /> {dep.package}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                    {dep.version}
                  </td>
                  <td className="px-6 py-4 font-semibold whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold border gap-1.5 ${getStatusColor(dep.status)}`}>
                      {dep.status !== 'safe' && <ShieldAlert size={12}/>}
                      {dep.vuln}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-emerald-400 font-bold">
                    {dep.upgraded ? 'Applied' : `v${dep.fix}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {dep.upgraded ? (
                       <span className="text-emerald-500 font-bold text-xs uppercase tracking-widest px-3">Upgraded</span>
                    ) : (
                      <button 
                        onClick={() => handleUpgrade(dep.id)}
                        className="text-white hover:text-white transition-all bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-4 py-2 rounded-lg border border-blue-500/20 shadow-[0_0_15px_rgba(37,99,235,0.3)] flex items-center gap-2 ml-auto text-xs font-bold uppercase tracking-widest"
                      >
                         <ArrowUpCircle size={14} /> Auto Upgrade
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dependencies;
