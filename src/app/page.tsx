'use client';

import React from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import LeftPanel from '@/components/LeftPanel';
import CenterPanel from '@/components/CenterPanel';
import RightPanel from '@/components/RightPanel';
import { ShieldAlert, RefreshCw, Radio, FileWarning } from 'lucide-react';

export default function Home() {
  const { activeScenario, setActiveScenario, resetAll } = useCrimeStore();

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0b0f19] text-slate-100 overflow-hidden relative scanlines">
      
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 cyber-grid pointer-events-none opacity-20 z-0" />

      {/* Global Top Command Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between px-6 z-10 backdrop-blur-md relative">
        {/* Logo and Subheading */}
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg shadow-inner glow-cyan/10">
            <Radio className="w-5 h-5 text-neon-cyan animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-white uppercase glow-text-cyan flex items-center gap-1.5">
              Project KAVACH
              <span className="text-[9px] font-mono font-medium tracking-normal text-slate-500 lowercase bg-slate-900 border border-slate-800 px-1 rounded">
                v1.0.4-dev
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
              Karnataka Police Crime Analytics Command Center
            </p>
          </div>
        </div>

        {/* Tactical Scenario Quick-Selector */}
        <div className="hidden md:flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-lg p-1">
          <span className="text-[9px] font-bold text-slate-500 px-2 uppercase tracking-wider">
            Operational Scenarios:
          </span>
          
          <button
            onClick={() => setActiveScenario(1)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 1
                ? 'bg-rose-500/20 text-neon-rose border border-rose-500/40 glow-rose/10 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            S1: ATM Skimming
          </button>
          
          <button
            onClick={() => setActiveScenario(2)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 2
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 glow-yellow/10 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            S2: Cyber Money Trail
          </button>

          <button
            onClick={() => setActiveScenario(3)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 3
                ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-500/40 glow-cyan/10 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            S3: Repeat Offender Timelines
          </button>
          
          {activeScenario !== null && (
            <button
              onClick={() => setActiveScenario(null)}
              className="px-2.5 py-1 rounded text-xs font-bold text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all cursor-pointer border border-transparent hover:border-rose-500/20"
            >
              Clear
            </button>
          )}
        </div>

        {/* Grid Status, Refresh & Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] tracking-wider text-slate-300 font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse glow-green" />
            <span>GRID LINK: SYNCED</span>
          </div>

          <button
            onClick={resetAll}
            className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-neon-cyan hover:border-cyan-500/40 hover:glow-cyan rounded-lg transition-all cursor-pointer"
            title="Reset Command Center Workspace"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Command Center Layout (3-Panel Flex grid) */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 z-10 relative">
        {/* Left Panel: Conversational Intelligence Interface */}
        <LeftPanel />

        {/* Center Panel: Tabbed Workspace */}
        <CenterPanel />

        {/* Right Panel: Decision Support & Profiling Engine */}
        <RightPanel />
      </main>

      {/* Emerging Threat Alert Banner Overlay */}
      {activeScenario === null && (
        <div className="bg-amber-950/20 border-t border-amber-900/40 h-6 px-6 z-10 flex items-center justify-between text-[9px] text-amber-400 font-mono">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            <span>EMERGING THREAT LEVEL: STABLE</span>
            <span className="text-slate-500">|</span>
            <span>Predictive early warnings active for Jayanagar burglary sectors. Patrol dispatched.</span>
          </div>
          <div>BENGALURU CYBER GRID SECURE</div>
        </div>
      )}
    </div>
  );
}
