'use client';

import React from 'react';
import { useCrimeStore, UserRole } from '@/app/store/useCrimeStore';
import { maskPII, MOCK_FIR_DATABASE } from '@/data/crimeDatabase';
import { Shield, ShieldAlert, Cpu, Calendar, Activity, CheckCircle, Lock, Users } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function RightPanel() {
  const {
    role,
    setRole,
    selectedNode,
    selectedFIR,
    activeScenario,
    setSelectedNode,
    setSelectedFIR
  } = useCrimeStore();

  const isAnalyst = role === 'Analyst';

  // Role details for badge
  const roleColors: Record<UserRole, string> = {
    Investigator: 'border-cyan-500 text-neon-cyan bg-cyan-500/10 shadow-cyan-500/20',
    Analyst: 'border-emerald-500 text-neon-green bg-emerald-500/10 shadow-emerald-500/20',
    Supervisor: 'border-purple-500 text-purple-400 bg-purple-500/10 shadow-purple-500/20',
    Policymaker: 'border-rose-500 text-neon-rose bg-rose-500/10 shadow-rose-500/20'
  };

  // Compile general database stats for default view
  const getGeneralStats = () => {
    const stats: Record<string, number> = {};
    MOCK_FIR_DATABASE.forEach(f => {
      stats[f.CrimeMajorHead] = (stats[f.CrimeMajorHead] || 0) + 1;
    });
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  };

  const chartData = getGeneralStats();

  return (
    <div className="w-full lg:w-96 flex flex-col h-full bg-slate-900 border-l border-slate-800 relative z-10">
      {/* Panel Header & Governance Switcher */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-neon-cyan" />
            <h2 className="text-sm font-semibold tracking-wider text-slate-300 uppercase">
              Decision Support Engine
            </h2>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border shadow-sm ${roleColors[role]}`}>
            {role.toUpperCase()}
          </span>
        </div>

        {/* Governance Role Selector */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
            Role-Based Governance Level
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['Investigator', 'Analyst', 'Supervisor', 'Policymaker'] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`py-1.5 px-2 text-xs rounded border transition-all cursor-pointer text-center font-medium ${
                  role === r
                    ? 'border-cyan-500 text-neon-cyan bg-cyan-500/10 shadow-sm shadow-cyan-500/30 font-bold'
                    : 'border-slate-800 text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Support Panel Context Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 min-h-0 bg-slate-950/20">
        
        {/* Render Case/FIR Details if selected */}
        {selectedFIR && !selectedNode && (
          <div className="space-y-4 animate-fade-in">
            {/* Case Dossier Title */}
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[9px] uppercase tracking-wider font-mono text-neon-cyan font-bold">
                  Case Master File
                </span>
                <span className={`text-[9px] uppercase px-1.5 rounded font-mono ${
                  selectedFIR.CaseStatus === 'Closed' 
                    ? 'bg-emerald-500/10 text-neon-green border border-emerald-500/25' 
                    : 'bg-rose-500/10 text-neon-rose border border-rose-500/25'
                }`}>
                  {selectedFIR.CaseStatus}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">
                FIR No: {selectedFIR.CaseNo}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">
                Registered: {new Date(selectedFIR.CrimeRegisteredDate).toLocaleDateString()}
              </p>
            </div>

            {/* Case Details */}
            <div className="space-y-2.5 text-xs">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1">
                Incident Specifics
              </h4>
              <div className="grid grid-cols-2 gap-3 text-slate-300">
                <div>
                  <span className="text-slate-500 block text-[10px]">POLICE STATION:</span>
                  <span>{selectedFIR.PoliceStation}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">CRIME CATEGORY:</span>
                  <span>{selectedFIR.CrimeCategory}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">GRAVITY LEVEL:</span>
                  <span className={selectedFIR.GravityOffence === 'Heinous' ? 'text-neon-rose font-bold' : 'text-slate-300'}>
                    {selectedFIR.GravityOffence}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">INCIDENT TIME:</span>
                  <span>{new Date(selectedFIR.IncidentFromDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] mb-0.5">COMPLAINANT:</span>
                <span className="text-slate-200">
                  {isAnalyst ? maskPII(selectedFIR.Complainant.ComplainantName) : selectedFIR.Complainant.ComplainantName} ({selectedFIR.Complainant.AgeYear}Y, {selectedFIR.Complainant.Occupation})
                </span>
              </div>

              <div className="mt-3">
                <span className="text-slate-500 block text-[10px] mb-1">FACTS OF INCIDENT:</span>
                <p className="bg-slate-900/60 p-2.5 rounded border border-slate-800/80 leading-relaxed text-slate-300 text-[11px]">
                  {isAnalyst ? maskPII(selectedFIR.BriefFacts) : selectedFIR.BriefFacts}
                </p>
              </div>
            </div>

            {/* Case Timeline */}
            <div className="space-y-3">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1">
                Investigation Timeline
              </h4>
              <div className="relative pl-4 space-y-3 border-l border-slate-800">
                <div className="relative">
                  <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <div className="text-[10px] font-semibold text-slate-200">Incident Reported</div>
                  <div className="text-[9px] text-slate-500">{new Date(selectedFIR.IncidentFromDate).toLocaleDateString()}</div>
                </div>
                <div className="relative">
                  <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <div className="text-[10px] font-semibold text-slate-200">FIR Registered at PS</div>
                  <div className="text-[9px] text-slate-500">{new Date(selectedFIR.CrimeRegisteredDate).toLocaleDateString()}</div>
                </div>
                {selectedFIR.ArrestSurrender.length > 0 && (
                  <div className="relative">
                    <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <div className="text-[10px] font-semibold text-slate-200">Suspect Apprehended</div>
                    <div className="text-[9px] text-slate-500">{selectedFIR.ArrestSurrender[0].ArrestSurrenderDate}</div>
                  </div>
                )}
                {selectedFIR.Chargesheet ? (
                  <div className="relative font-bold text-neon-green">
                    <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="text-[10px]">Chargesheet Filed (Form A)</div>
                    <div className="text-[9px] text-slate-500">{selectedFIR.Chargesheet.csdate}</div>
                  </div>
                ) : (
                  <div className="relative text-slate-500">
                    <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <div className="text-[10px]">Chargesheet Pending</div>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setSelectedFIR(null)}
              className="w-full py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded text-[10px] tracking-wider uppercase transition-all cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* Render Suspect Details if selected */}
        {selectedNode && selectedNode.type === 'suspect' && (
          <div className="space-y-5 animate-fade-in">
            {/* Suspect Profile Card */}
            <div className="p-3 bg-rose-950/10 border border-rose-900/30 rounded-lg flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-mono text-neon-rose font-bold">
                  High-Risk Offender
                </span>
                <h3 className="text-sm font-bold text-white">
                  {isAnalyst ? maskPII(selectedNode.label) : selectedNode.label}
                </h3>
                <span className="text-[10px] text-slate-500">
                  ID: {selectedNode.details.PersonID} | Phone: {isAnalyst ? maskPII(selectedNode.details.PhoneNo) : selectedNode.details.PhoneNo}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">RISK SCORE</span>
                <span className="text-lg font-black text-neon-rose font-mono">
                  {selectedNode.details.RiskScore.overall}%
                </span>
              </div>
            </div>

            {/* Socio-demographic indicators */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-3 space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                Criminological Demographics
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[9px]">ECONOMIC STRESS INDEX:</span>
                  <span className="text-slate-200 font-semibold">{selectedNode.details.SocioDemographic.economicStressIndex}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px]">URBANIZATION DENSITY:</span>
                  <span className="text-slate-200 font-semibold">{selectedNode.details.SocioDemographic.urbanizationDensity}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px]">CRIMINAL HISTORY:</span>
                  <span className="text-rose-400 font-bold">{selectedNode.details.SocioDemographic.criminalHistoryCount} Priors</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px]">PRIMARY MODUS OPERANDI:</span>
                  <span className="text-slate-200 truncate block">{selectedNode.details.ModusOperandi.split('.')[0]}</span>
                </div>
              </div>
            </div>

            {/* Routine Activity Theory Risk Score Graph */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1">
                Routine Activity Theory Breakdown
              </h4>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Motivated Offender', score: selectedNode.details.RiskScore.motivatedOffender, fill: '#f43f5e' },
                      { name: 'Target Suitability', score: selectedNode.details.RiskScore.targetSuitability, fill: '#f59e0b' },
                      { name: 'Guardian Absence', score: selectedNode.details.RiskScore.absenceOfGuardian, fill: '#38bdf8' }
                    ]}
                    layout="vertical"
                    margin={{ top: 5, right: 15, left: -25, bottom: 5 }}
                  >
                    <XAxis type="number" domain={[0, 100]} stroke="#475569" fontSize={9} />
                    <YAxis dataKey="name" type="category" stroke="#475569" fontSize={8} />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
                    <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                      {
                        [
                          { fill: '#f43f5e' },
                          { fill: '#f59e0b' },
                          { fill: '#38bdf8' }
                        ].map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.fill} />
                        ))
                      }
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Explainable AI (XAI) Reasoning Trail */}
            <div className="space-y-3">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-neon-cyan" />
                Explainable AI Reasoning path
              </h4>
              <div className="bg-slate-950/80 rounded border border-slate-800 p-2.5 space-y-2 text-[10px] text-slate-400">
                <div className="flex gap-2">
                  <span className="font-bold text-neon-cyan">STEP 1:</span>
                  <span>Modus Operandi matches 92% with known syndicate patterns.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-neon-cyan">STEP 2:</span>
                  <span>Financial accounts linked to skimming withdrawals are registered under phone tower grids matching suspect.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-neon-cyan">STEP 3:</span>
                  <span>Suspect vehicle registered under Kingpin coordinates tracked near incident site.</span>
                </div>
                <div className="border-t border-slate-800/80 pt-1.5 mt-1.5 font-semibold text-rose-400 text-center">
                  Overall Decision Risk Level: CRITICAL FLAG
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedNode(null)}
              className="w-full py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded text-[10px] tracking-wider uppercase transition-all cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* Render Bank Account details if selected */}
        {selectedNode && selectedNode.type === 'bank_account' && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-3 bg-amber-950/10 border border-amber-900/30 rounded-lg">
              <span className="text-[9px] uppercase tracking-wider font-mono text-amber-500 font-bold">
                Transaction Ledger Audit
              </span>
              <h3 className="text-sm font-bold text-white font-mono">
                ACC: {isAnalyst ? maskPII(selectedNode.id.replace('bank-', '')) : selectedNode.id.replace('bank-', '')}
              </h3>
              <div className="mt-2 text-xs text-slate-400 flex items-center justify-between">
                <span>Holder: {isAnalyst ? maskPII(selectedNode.details.HolderName) : selectedNode.details.HolderName}</span>
                <span className="text-slate-200 font-bold">₹{selectedNode.details.Balance.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-800 pb-1">
                Recent Ledger Transactions
              </h4>
              <div className="bg-slate-900/60 rounded border border-slate-800 overflow-x-auto text-[10px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 bg-slate-950/30">
                      <th className="p-2">TXN ID</th>
                      <th className="p-2">TYPE</th>
                      <th className="p-2 text-right">AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-300">
                    <tr className="border-b border-slate-850 hover:bg-slate-800/40">
                      <td className="p-2 font-mono">TXN1023</td>
                      <td className="p-2 text-rose-400">Withdrawal</td>
                      <td className="p-2 text-right font-mono font-semibold">₹45,000</td>
                    </tr>
                    <tr className="border-b border-slate-850 hover:bg-slate-800/40">
                      <td className="p-2 font-mono">TXN1022</td>
                      <td className="p-2 text-emerald-400">Deposit</td>
                      <td className="p-2 text-right font-mono font-semibold">₹1,20,000</td>
                    </tr>
                    <tr className="border-b border-slate-850 hover:bg-slate-800/40">
                      <td className="p-2 font-mono">TXN1019</td>
                      <td className="p-2 text-rose-400">Transfer</td>
                      <td className="p-2 text-right font-mono font-semibold">₹80,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <button
              onClick={() => setSelectedNode(null)}
              className="w-full py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded text-[10px] tracking-wider uppercase transition-all cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* DEFAULT VIEW (No selection loaded) */}
        {!selectedNode && !selectedFIR && (
          <div className="space-y-5 animate-fade-in text-center py-6">
            <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
              <ShieldAlert className="w-6 h-6 animate-pulse text-neon-cyan" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-white">
                Dossier Profiling Engine Idle
              </h3>
              <p className="text-[11px] text-slate-500 max-w-[220px] mx-auto leading-normal">
                Click any case file marker on the map, bank account on the trail, or suspect node in the network to inspect and calculate risk indices.
              </p>
            </div>

            {/* General Crime heads statistics chart */}
            <div className="border-t border-slate-800/80 pt-5 space-y-3">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold text-left pl-1">
                Aggregate Crime Database Heads
              </h4>
              <div className="h-44 w-full bg-slate-900/20 border border-slate-800/80 rounded-lg p-2 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#475569" fontSize={8} />
                    <YAxis stroke="#475569" fontSize={8} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: '#0f172a', borderColor: '#334155', fontSize: 9 }} />
                    <Bar dataKey="value" fill="#0284c7" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#38bdf8' : '#60a5fa'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
