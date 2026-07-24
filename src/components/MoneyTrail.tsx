'use client';

import React, { useState } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import { MOCK_TRANSACTIONS, MOCK_ACCOUNTS, maskPII } from '@/data/crimeDatabase';
import { ArrowRight, AlertTriangle, ShieldCheck, TrendingDown, DollarSign } from 'lucide-react';

export default function MoneyTrail() {
  const { role, setSelectedNode } = useCrimeStore();
  const [selectedAccNo, setSelectedAccNo] = useState<string | null>(null);

  // Group accounts in the order of transaction hops
  const chainAccounts = [
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "20194837493")!, step: 0, label: "Victim Source" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123450")!, step: 1, label: "Mule Node 1" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123451")!, step: 2, label: "Shell Corp Node 2" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123452")!, step: 3, label: "Shell Corp Node 3" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123453")!, step: 4, label: "Layering Node 4" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123454")!, step: 5, label: "Seychelles Offshore Destination" },
  ];

  const handleAccountClick = (acc: any) => {
    setSelectedAccNo(acc.AccountNo);
    
    // Sync into the store so it populates the Right Panel
    setSelectedNode({
      id: `bank-${acc.AccountNo}`,
      label: acc.HolderName,
      type: 'bank_account',
      val: 12,
      details: acc
    });
  };

  const isAnalyst = role === 'Analyst';

  return (
    <div className="w-full h-full flex flex-col bg-slate-950/60 rounded-xl border border-slate-800 p-4 gap-4 relative">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-amber-500 animate-pulse" />
          <h3 className="text-sm font-semibold tracking-wider text-slate-300">
            Cyber Fraud Financial money Trail
          </h3>
        </div>
        <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/25">
          Flow: Active Layering Detected
        </span>
      </div>

      <div className="text-xs text-slate-400">
        Tracing the multi-hop transaction chain originating from Investment Fraud Case [FIR: 104430006202600010]. 
        Select any node to view balances and risk indices.
      </div>

      {/* Main money flow path container */}
      <div className="flex-1 min-h-[300px] overflow-x-auto overflow-y-hidden flex items-center justify-center p-4 relative">
        
        {/* SVG background flows with pulsing neon dots */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ minWidth: '900px' }}>
          <defs>
            <linearGradient id="flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          
          {/* Animated Pulsing Flows between nodes */}
          <path
            d="M 120 180 Q 230 180 340 180 T 560 180 T 780 180"
            fill="none"
            stroke="url(#flow-grad)"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.3"
          />
          
          {/* Animated dot flow representing money transfers */}
          <circle r="4" fill="#fbbf24" className="filter drop-shadow-[0_0_5px_rgba(251,191,36,0.8)]">
            <animateMotion
              path="M 100 180 Q 250 180 350 180 T 580 180 T 800 180"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>

        {/* Nodes Grid */}
        <div className="flex items-center gap-6 z-10 w-max py-8">
          {chainAccounts.map((acc, index) => {
            const isSelected = selectedAccNo === acc.AccountNo;
            const cardName = isAnalyst ? maskPII(acc.HolderName) : acc.HolderName;
            const cardAcc = isAnalyst ? maskPII(acc.AccountNo) : acc.AccountNo;

            return (
              <React.Fragment key={acc.AccountNo}>
                {/* Account card */}
                <div
                  onClick={() => handleAccountClick(acc)}
                  className={`w-40 p-3 bg-slate-900 border rounded-lg transition-all duration-300 cursor-pointer text-left shadow-lg hover:scale-102 flex flex-col gap-2 relative ${
                    isSelected 
                      ? 'border-amber-500 bg-amber-950/20 scale-102 shadow-amber-500/20 glow-yellow' 
                      : acc.IsSuspicious 
                        ? 'border-rose-500/40 hover:border-rose-500/80 bg-slate-900' 
                        : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Step indicator */}
                  <span className={`text-[8px] uppercase tracking-widest font-mono font-bold px-1.5 py-0.5 rounded ${
                    acc.step === 0 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : acc.step === 5 
                        ? 'bg-rose-500/10 text-neon-rose' 
                        : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {acc.label}
                  </span>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-100 truncate">
                      {cardName}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {cardAcc}
                    </span>
                  </div>

                  <div className="border-t border-slate-800/80 pt-1.5 flex items-center justify-between text-[9px] text-slate-400">
                    <span>{acc.BankName.split(" ")[0]}</span>
                    <span className="font-mono text-slate-300 font-semibold">
                      ₹{(acc.Balance / 100000).toFixed(1)}L
                    </span>
                  </div>

                  {acc.IsSuspicious && (
                    <div className="absolute -top-1.5 -right-1.5 p-0.5 bg-rose-600 rounded-full text-white shadow-md animate-bounce" title="Suspicious Activity Flagged">
                      <AlertTriangle className="w-3 h-3" />
                    </div>
                  )}
                </div>

                {/* Arrow connector between steps (except last node) */}
                {index < chainAccounts.length - 1 && (
                  <div className="flex flex-col items-center justify-center text-slate-600 select-none">
                    <ArrowRight className="w-4 h-4 text-slate-500 animate-pulse" />
                    <span className="text-[8px] font-mono text-amber-500 mt-1">
                      ₹{((MOCK_TRANSACTIONS[index]?.Amount || 0) / 100000).toFixed(1)}L
                    </span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Transaction Hop Details */}
      {selectedAccNo && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-300">
          <h4 className="font-semibold text-white mb-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            Transaction Audit Trail
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-400">
            <div>
              <span className="text-slate-500 block">Holder Name:</span>
              <span className="text-slate-200">
                {isAnalyst 
                  ? maskPII(chainAccounts.find(a => a.AccountNo === selectedAccNo)?.HolderName || '') 
                  : chainAccounts.find(a => a.AccountNo === selectedAccNo)?.HolderName
                }
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Mule Status:</span>
              <span className={chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsMule ? 'text-rose-400 font-medium' : 'text-slate-300'}>
                {chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsMule ? 'Verified Mule Account' : 'Standard Account'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Bank Link:</span>
              <span className="text-slate-200">{chainAccounts.find(a => a.AccountNo === selectedAccNo)?.BankName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Suspicious Activity:</span>
              <span className="text-rose-400 font-semibold">
                {chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsSuspicious ? 'HIGH ALERT' : 'NONE'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
