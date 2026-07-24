'use client';

import React, { useState } from 'react';
import { useCrimeStore, UserRole } from '@/app/store/useCrimeStore';
import { maskPII, MOCK_FIR_DATABASE } from '@/data/crimeDatabase';
import { Shield, ShieldAlert, Cpu, Lock, Info, X } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface RightPanelProps {
  isCollapsed?: boolean;
}

export default function RightPanel({ isCollapsed = false }: RightPanelProps) {
  const {
    role,
    currentUser,
    selectedNode,
    selectedFIR,
    setSelectedNode,
    setSelectedFIR
  } = useCrimeStore();

  const [showHelp, setShowHelp] = useState(false);
  const isAnalyst = role === 'Analyst';

  // Role details for badge
  const roleColors: Record<UserRole, string> = {
    Investigator: 'border-sky-200 text-sky-700 bg-sky-50 shadow-sm',
    Analyst: 'border-emerald-200 text-emerald-700 bg-emerald-50 shadow-sm',
    Supervisor: 'border-purple-200 text-purple-700 bg-purple-50 shadow-sm',
    Policymaker: 'border-rose-200 text-rose-700 bg-rose-50 shadow-sm'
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

  // Render Squeezed (Collapsed) View
  if (isCollapsed) {
    return (
      <div className="w-full h-full bg-white border-l border-slate-200 flex flex-col items-center py-6 gap-6 select-none shadow-sm z-10">
        <Shield className="w-5 h-5 text-sky-600" />
        <div className="flex-1 flex items-center justify-center">
          <span className="transform -rotate-90 whitespace-nowrap text-slate-400 font-extrabold uppercase tracking-widest text-[10px]">
            Decision Support
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-96 flex flex-col h-full bg-white border-l border-slate-200 relative z-10 shadow-sm">
      {/* Panel Header & Governance Badge */}
      <div className="p-4 border-b border-slate-200 bg-white/95 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-sky-600" />
            <h2 className="text-sm font-extrabold tracking-widest text-slate-700 uppercase">
              Decision Support
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Help Button */}
            <div className="relative">
              <button
                onMouseEnter={() => setShowHelp(true)}
                onMouseLeave={() => setShowHelp(false)}
                className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-center"
                title="Panel Scope Information"
              >
                <Info className="w-4 h-4" />
              </button>
              {showHelp && (
                <div className="absolute right-0 top-9 z-30 w-72 p-3.5 bg-white border border-slate-200 text-slate-700 rounded-lg shadow-xl animate-fade-in text-xs font-semibold leading-relaxed pointer-events-none text-left">
                  <span className="font-bold text-sky-700 uppercase text-[9px] tracking-wider block mb-1">
                    Panel Capability: Decision Support
                  </span>
                  Calculates Routine Activity Theory (RAT) risk scores, plots Explainable AI (XAI) inference steps, and presents complete suspect timelines. Obscures PII automatically for Analyst clearance.
                </div>
              )}
            </div>

            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border shadow-sm ${roleColors[role]}`}>
              {role.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Secure Clearance Level Card (Read Only) */}
        {currentUser && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-2.5 relative overflow-hidden">
            <div className="absolute right-3 top-3 text-slate-300">
              <Lock className="w-5 h-5 text-sky-600" />
            </div>
            <span className="text-[10px] uppercase tracking-widest font-mono text-sky-600 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              Clearance Token Verified
            </span>
            <div className="text-sm leading-snug">
              <div className="text-slate-900 font-black text-base">{currentUser.name}</div>
              <div className="text-slate-500 font-mono text-xs font-semibold">{currentUser.badgeId}</div>
            </div>
            <div className="text-xs text-slate-500 border-t border-slate-200/80 pt-2 mt-1 flex justify-between items-center font-bold">
              <span>CLEARANCE LEVEL:</span>
              <span className="font-extrabold text-slate-800 text-sm">{role.toUpperCase()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Info Help Overlay Banner */}
      {showHelp && (
        <div className="relative">
          {/* Note: help info state is handled dynamically in relative hover card. */}
        </div>
      )}

      {/* Main Support Panel Context Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 min-h-0 bg-slate-50/20">
        
        {/* Render Case/FIR Details if selected */}
        {selectedFIR && !selectedNode && (
          <div className="space-y-4 animate-fade-in">
            {/* Case Dossier Title */}
            <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-wider font-mono text-sky-600 font-extrabold">
                  Case Master File
                </span>
                <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-mono font-extrabold border ${
                  selectedFIR.CaseStatus === 'Closed' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-rose-55 text-rose-700 border-rose-200 bg-rose-50'
                }`}>
                  {selectedFIR.CaseStatus}
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                FIR No: {selectedFIR.CaseNo}
              </h3>
              <p className="text-sm text-slate-650 mt-1 font-bold">
                Registered: {new Date(selectedFIR.CrimeRegisteredDate).toLocaleDateString()}
              </p>
            </div>

            {/* Case Details */}
            <div className="space-y-3.5 text-base font-bold text-slate-800">
              <h4 className="text-xs text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200 pb-1.5">
                Incident Specifics
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-455 block text-xs font-bold">POLICE STATION:</span>
                  <span className="font-black text-slate-900 text-[15px]">{selectedFIR.PoliceStation.split(' ')[0]}</span>
                </div>
                <div>
                  <span className="text-slate-455 block text-xs font-bold">CRIME CATEGORY:</span>
                  <span className="font-black text-slate-900 text-[15px]">{selectedFIR.CrimeCategory}</span>
                </div>
                <div>
                  <span className="text-slate-455 block text-xs font-bold">GRAVITY LEVEL:</span>
                  <span className={selectedFIR.GravityOffence === 'Heinous' ? 'text-rose-600 font-bold' : 'font-bold text-slate-850'}>
                    {selectedFIR.GravityOffence}
                  </span>
                </div>
                <div>
                  <span className="text-slate-455 block text-xs font-bold">INCIDENT TIME:</span>
                  <span className="font-black text-slate-900 text-[15px]">{new Date(selectedFIR.IncidentFromDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-455 block text-xs font-bold mb-1">COMPLAINANT:</span>
                <span className="font-bold text-slate-850 text-[15px]">
                  {isAnalyst ? maskPII(selectedFIR.Complainant.ComplainantName) : selectedFIR.Complainant.ComplainantName} ({selectedFIR.Complainant.AgeYear}Y, {selectedFIR.Complainant.Occupation})
                </span>
              </div>

              <div className="mt-4">
                <span className="text-slate-455 block text-xs font-bold mb-1.5">FACTS OF INCIDENT:</span>
                <p className="bg-slate-50 p-3.5 rounded border border-slate-200 leading-relaxed text-slate-800 text-[15px] font-bold">
                  {isAnalyst ? maskPII(selectedFIR.BriefFacts) : selectedFIR.BriefFacts}
                </p>
              </div>
            </div>

            {/* Case Timeline */}
            <div className="space-y-3">
              <h4 className="text-[9px] text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200 pb-1">
                Investigation Timeline
              </h4>
              <div className="relative pl-4 space-y-3 border-l border-slate-200 ml-1">
                <div className="relative">
                  <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-sky-500" />
                  <div className="text-[10px] font-bold text-slate-700">Incident Reported</div>
                  <div className="text-[9px] text-slate-400">{new Date(selectedFIR.IncidentFromDate).toLocaleDateString()}</div>
                </div>
                <div className="relative">
                  <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-sky-500" />
                  <div className="text-[10px] font-bold text-slate-700">FIR Registered at PS</div>
                  <div className="text-[9px] text-slate-400">{new Date(selectedFIR.CrimeRegisteredDate).toLocaleDateString()}</div>
                </div>
                {selectedFIR.ArrestSurrender.length > 0 && (
                  <div className="relative">
                    <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-rose-500" />
                    <div className="text-[10px] font-bold text-slate-700">Suspect Apprehended</div>
                    <div className="text-[9px] text-slate-400">{selectedFIR.ArrestSurrender[0].ArrestSurrenderDate}</div>
                  </div>
                )}
                {selectedFIR.Chargesheet ? (
                  <div className="relative font-bold text-emerald-600">
                    <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="text-[10px]">Chargesheet Filed (Form A)</div>
                    <div className="text-[9px] text-slate-400">{selectedFIR.Chargesheet.csdate}</div>
                  </div>
                ) : (
                  <div className="relative text-slate-400">
                    <span className="absolute -left-[20px] top-1 w-2 h-2 rounded-full bg-slate-300" />
                    <div className="text-[10px]">Chargesheet Pending</div>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setSelectedFIR(null)}
              className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded text-[10px] tracking-wider uppercase transition-all cursor-pointer font-bold"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* Render Suspect Details if selected */}
        {selectedNode && selectedNode.type === 'suspect' && (
          <div className="space-y-5 animate-fade-in">
            {/* Suspect Profile Card */}
            <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-mono text-rose-600 font-extrabold">
                  High-Risk Offender
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  {isAnalyst ? maskPII(selectedNode.label) : selectedNode.label}
                </h3>
                <span className="text-xs text-slate-500 font-semibold">
                  ID: {selectedNode.details.PersonID} | Phone: {isAnalyst ? maskPII(selectedNode.details.PhoneNo) : selectedNode.details.PhoneNo}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block font-bold">RISK INDEX</span>
                <span className="text-xl font-black text-rose-600 font-mono">
                  {selectedNode.details.RiskScore.overall}%
                </span>
              </div>
            </div>

            {/* Socio-demographics */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
              <h4 className="text-xs text-slate-650 uppercase tracking-wider font-bold">
                Criminological Demographics
              </h4>
              <div className="grid grid-cols-2 gap-4 text-[15px] font-bold text-slate-700">
                <div>
                  <span className="text-slate-500 block text-xs font-bold">ECONOMIC STRESS INDEX:</span>
                  <span className="font-extrabold text-slate-900">{selectedNode.details.SocioDemographic.economicStressIndex}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-bold">URBANIZATION DENSITY:</span>
                  <span className="font-extrabold text-slate-900">{selectedNode.details.SocioDemographic.urbanizationDensity}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-bold">CRIMINAL HISTORY:</span>
                  <span className="text-rose-600 font-black">{selectedNode.details.SocioDemographic.criminalHistoryCount} Priors</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs font-bold">PRIMARY MODUS OPERANDI:</span>
                  <span className="truncate block font-extrabold text-slate-900">{selectedNode.details.ModusOperandi.split('.')[0]}</span>
                </div>
              </div>
            </div>

            {/* Routine Activity Theory Risk Score Graph */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200 pb-1">
                Routine Activity Theory Breakdown
              </h4>
              <div className="h-36 w-full bg-white border border-slate-200 rounded-lg p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Motivated Offender', score: selectedNode.details.RiskScore.motivatedOffender, fill: '#e11d48' },
                      { name: 'Target Suitability', score: selectedNode.details.RiskScore.targetSuitability, fill: '#d97706' },
                      { name: 'Guardian Absence', score: selectedNode.details.RiskScore.absenceOfGuardian, fill: '#0284c7' }
                    ]}
                    layout="vertical"
                    margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
                  >
                    <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={8} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={8} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ background: '#ffffff', borderColor: '#e2e8f0', fontSize: 9 }} />
                    <Bar dataKey="score" radius={[0, 3, 3, 0]}>
                      {
                        [
                          { fill: '#e11d48' },
                          { fill: '#d97706' },
                          { fill: '#0284c7' }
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
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200 pb-1 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-sky-600" />
                Explainable AI Reasoning path
              </h4>
              <div className="bg-slate-50 rounded border border-slate-200 p-2.5 space-y-2 text-xs text-slate-650">
                <div className="flex gap-2">
                  <span className="font-bold text-sky-600">STEP 1:</span>
                  <span>Modus Operandi matches 92% with known syndicate patterns.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-sky-600">STEP 2:</span>
                  <span>Financial accounts linked to skimming withdrawals are registered under phone tower grids matching suspect.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-sky-600">STEP 3:</span>
                  <span>Suspect vehicle registered under Kingpin coordinates tracked near incident site.</span>
                </div>
                <div className="border-t border-slate-200/80 pt-1.5 mt-1.5 font-bold text-rose-600 text-center">
                  Overall Decision Risk Level: CRITICAL FLAG
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedNode(null)}
              className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded text-xs tracking-wider uppercase transition-all cursor-pointer font-bold"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* Render Bank Account details if selected */}
        {selectedNode && selectedNode.type === 'bank_account' && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <span className="text-[10px] uppercase tracking-wider font-mono text-amber-700 font-bold">
                Transaction Ledger Audit
              </span>
              <h3 className="text-sm font-bold text-slate-800 font-mono mt-1">
                ACC: {isAnalyst ? maskPII(selectedNode.id.replace('bank-', '')) : selectedNode.id.replace('bank-', '')}
              </h3>
              <div className="mt-2 text-sm text-slate-600 flex items-center justify-between font-semibold">
                <span>Holder: {isAnalyst ? maskPII(selectedNode.details.HolderName) : selectedNode.details.HolderName}</span>
                <span className="text-slate-800 font-bold">₹{selectedNode.details.Balance.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200 pb-1">
                Recent Ledger Transactions
              </h4>
              <div className="bg-white rounded border border-slate-200 overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 bg-slate-50/50">
                      <th className="p-2">TXN ID</th>
                      <th className="p-2">TYPE</th>
                      <th className="p-2 text-right">AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-650">
                    <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-2 font-mono">TXN1023</td>
                      <td className="p-2 text-rose-600 font-semibold">Withdrawal</td>
                      <td className="p-2 text-right font-mono font-semibold">₹45,000</td>
                    </tr>
                    <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-2 font-mono">TXN1022</td>
                      <td className="p-2 text-emerald-600 font-semibold">Deposit</td>
                      <td className="p-2 text-right font-mono font-semibold">₹1,20,000</td>
                    </tr>
                    <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-2 font-mono">TXN1019</td>
                      <td className="p-2 text-rose-600 font-semibold">Transfer</td>
                      <td className="p-2 text-right font-mono font-semibold">₹80,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <button
              onClick={() => setSelectedNode(null)}
              className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded text-xs tracking-wider uppercase transition-all cursor-pointer font-bold"
            >
              Clear Selection
            </button>
          </div>
        )}

        {/* DEFAULT VIEW (No selection loaded) */}
        {!selectedNode && !selectedFIR && (
          <div className="space-y-5 animate-fade-in text-center py-6">
            <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-slate-400 shadow-sm">
              <ShieldAlert className="w-5 h-5 text-sky-600 animate-pulse" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-800">
                Profiling Engine Standby
              </h3>
              <p className="text-xs text-slate-500 max-w-[220px] mx-auto leading-normal">
                Click any case marker on the map, bank node on the money trail, or suspect node in the network to inspect risk parameters.
              </p>
            </div>

            {/* General Crime heads statistics chart */}
            <div className="border-t border-slate-200/80 pt-5 space-y-3">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-bold text-left pl-1">
                Aggregate Crime Database Heads
              </h4>
              <div className="h-40 w-full bg-white border border-slate-200 rounded-lg p-2 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={7} />
                    <YAxis stroke="#94a3b8" fontSize={7} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: '#ffffff', borderColor: '#e2e8f0', fontSize: 9 }} />
                    <Bar dataKey="value" fill="#0284c7" radius={[3, 3, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0284c7' : '#0ea5e9'} />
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
