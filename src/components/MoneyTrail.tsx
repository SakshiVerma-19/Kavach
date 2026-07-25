'use client';

import React, { useState } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import { MOCK_TRANSACTIONS, MOCK_ACCOUNTS, maskPII } from '@/data/crimeDatabase';
import { ArrowRight, AlertTriangle, ShieldCheck, DollarSign } from 'lucide-react';

export default function MoneyTrail() {
  const { role, setSelectedNode } = useCrimeStore();
  const [selectedAccNo, setSelectedAccNo] = useState<string | null>(null);

  // Drag-to-scroll variables
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    // e.pageX needs to subtract offsetLeft of the scroll window
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeftState(scrollRef.current.scrollLeft);
  };

  const onMouseUp = () => {
    setIsDragging(false);
  };

  const onMouseLeave = () => {
    setIsDragging(false);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.6; // Scroll speed scaling factor
    scrollRef.current.scrollLeft = scrollLeftState - walk;
  };

  // Group accounts in the order of transaction hops
  const chainAccounts = [
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "20194837493")!, step: 0, label: "Victim Source" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123450")!, step: 1, label: "Mule Node 1" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123451")!, step: 2, label: "Shell Corp Node 2" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123452")!, step: 3, label: "Shell Corp Node 3" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123453")!, step: 4, label: "Layering Node 4" },
    { ...MOCK_ACCOUNTS.find(a => a.AccountNo === "90876123454")!, step: 5, label: "Seychelles Destination" },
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
    <div className="w-full h-full flex flex-col bg-white rounded-xl border border-slate-200 p-4 gap-4 relative shadow-sm">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4.5 h-4.5 text-amber-600 animate-pulse" />
          <h3 className="text-xs font-bold tracking-widest text-slate-700 uppercase">
            Financial Money Trail
          </h3>
        </div>
        <span className="text-[9px] uppercase font-mono px-2 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 font-bold">
          Flow: Active Layering Detected
        </span>
      </div>

      <div className="text-xs text-slate-500 leading-relaxed">
        Tracing the multi-hop transaction chain originating from Investment Fraud Case [FIR: 104430006202600010]. 
        Select any node to view balances and risk indices.
      </div>

      {/* Scrollable Flow Window Container */}
      <div
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseUp={onMouseUp}
        onMouseMove={onMouseMove}
        className="flex-1 min-h-[300px] overflow-x-auto overflow-y-hidden p-4 relative cursor-grab active:cursor-grabbing select-none scrollbar-thin"
      >
        <div className="relative w-[1140px] h-full flex items-center justify-start">
          {/* SVG background flows with pulsing dots */}
          <svg className="absolute inset-y-0 left-0 h-full pointer-events-none z-0" style={{ width: '1140px' }}>
            <defs>
              <linearGradient id="flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e11d48" />
                <stop offset="50%" stopColor="#d97706" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            
            {/* Animated Pulsing Flows between nodes */}
            <path
              d="M 80 150 L 1060 150"
              fill="none"
              stroke="url(#flow-grad)"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              opacity="0.45"
            />
            
            {/* Animated dot flow representing money transfers */}
            <circle r="5.5" fill="#d97706" className="filter drop-shadow-md">
              <animateMotion
                path="M 80 150 L 1060 150"
                dur="6s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>

          {/* Nodes Grid */}
          <div className="flex items-center gap-6 z-10 w-full py-8">
            {chainAccounts.map((acc, index) => {
              const isSelected = selectedAccNo === acc.AccountNo;
              const cardName = isAnalyst ? maskPII(acc.HolderName) : acc.HolderName;
              const cardAcc = isAnalyst ? maskPII(acc.AccountNo) : acc.AccountNo;

              return (
                <React.Fragment key={acc.AccountNo}>
                  {/* Account card */}
                  <div
                    onClick={() => handleAccountClick(acc)}
                    className={`w-40 p-3 bg-white border rounded-lg transition-all duration-300 cursor-pointer text-left shadow-sm hover:scale-102 flex flex-col gap-2 relative ${
                      isSelected 
                        ? 'border-amber-500 bg-amber-50/70 scale-102 shadow-md shadow-amber-500/10' 
                        : acc.IsSuspicious 
                          ? 'border-rose-300 hover:border-rose-500 bg-white' 
                          : 'border-slate-200 hover:border-slate-350 bg-white'
                    }`}
                  >
                    {/* Step indicator */}
                    <span className={`text-[8px] uppercase tracking-widest font-mono font-bold px-1.5 py-0.5 rounded w-max ${
                      acc.step === 0 
                        ? 'bg-emerald-50 text-emerald-700' 
                        : acc.step === 5 
                          ? 'bg-rose-50 text-rose-700' 
                          : 'bg-amber-50 text-amber-700'
                    }`}>
                      {acc.label}
                    </span>

                    <div>
                      <h4 className="text-xs font-bold text-slate-800 truncate">
                        {cardName}
                      </h4>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {cardAcc}
                      </span>
                    </div>

                    <div className="border-t border-slate-100 pt-1.5 flex items-center justify-between text-[9px] text-slate-500">
                      <span>{acc.BankName.split(" ")[0]}</span>
                      <span className="font-mono text-slate-850 font-bold">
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
                    <div className="flex flex-col items-center justify-center text-slate-400 select-none">
                      <ArrowRight className="w-4.5 h-4.5 text-slate-400 animate-pulse" />
                      <span className="text-[8px] font-mono text-amber-600 mt-1 font-bold">
                        ₹{((MOCK_TRANSACTIONS[index]?.Amount || 0) / 100000).toFixed(1)}L
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Transaction Hop Details */}
      {selectedAccNo && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 shadow-inner">
          <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            Transaction Audit Trail
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-500">
            <div>
              <span className="text-slate-400 block text-[9px] font-bold uppercase">Holder Name:</span>
              <span className="text-slate-800 font-medium">
                {isAnalyst 
                  ? maskPII(chainAccounts.find(a => a.AccountNo === selectedAccNo)?.HolderName || '') 
                  : chainAccounts.find(a => a.AccountNo === selectedAccNo)?.HolderName
                }
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[9px] font-bold uppercase">Mule Status:</span>
              <span className={chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsMule ? 'text-rose-600 font-bold' : 'text-slate-800 font-medium'}>
                {chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsMule ? 'Verified Mule Account' : 'Standard Account'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[9px] font-bold uppercase">Bank Link:</span>
              <span className="text-slate-800 font-medium">{chainAccounts.find(a => a.AccountNo === selectedAccNo)?.BankName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[9px] font-bold uppercase">Suspicious Activity:</span>
              <span className="text-rose-600 font-bold">
                {chainAccounts.find(a => a.AccountNo === selectedAccNo)?.IsSuspicious ? 'HIGH ALERT' : 'NONE'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
