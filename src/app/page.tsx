'use client';

import React, { useState, useEffect } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import LeftPanel from '@/components/LeftPanel';
import CenterPanel from '@/components/CenterPanel';
import RightPanel from '@/components/RightPanel';
import LoginPortal from '@/components/LoginPortal';
import { ShieldAlert, RefreshCw, Radio, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, currentUser, logoutUser, activeScenario, setActiveScenario, resetAll, fetchCases } = useCrimeStore();
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCases();
    }
  }, [isAuthenticated, fetchCases]);

  if (!isAuthenticated) {
    return <LoginPortal />;
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-100 text-slate-800 overflow-hidden relative">
      
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 cyber-grid pointer-events-none opacity-40 z-0" />

      {/* Global Top Command Header */}
      <header className="h-16 border-b border-slate-200 bg-white/95 flex items-center justify-between px-6 z-10 backdrop-blur-md relative shadow-sm">
        {/* Logo and Subheading */}
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-[20px] font-black tracking-widest text-slate-900 uppercase flex items-center gap-1.5">
              Project KAVACH
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
              Karnataka Police Crime Analytics Command Center
            </p>
          </div>
        </div>

        {/* Tactical Scenario Quick-Selector */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1">
          <span className="text-[9px] font-bold text-slate-400 px-2 uppercase tracking-wider">
            Scenarios:
          </span>
          
          <button
            onClick={() => setActiveScenario(1)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 1
                ? 'bg-rose-500/10 text-rose-600 border border-rose-200 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            S1: ATM Skimming
          </button>
          
          <button
            onClick={() => setActiveScenario(2)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 2
                ? 'bg-amber-500/10 text-amber-600 border border-amber-200 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            S2: Cyber Money Trail
          </button>

          <button
            onClick={() => setActiveScenario(3)}
            className={`px-3 py-1 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeScenario === 3
                ? 'bg-sky-500/10 text-sky-600 border border-sky-200 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
          >
            S3: Repeat Burglars
          </button>
          
          {activeScenario !== null && (
            <button
              onClick={() => setActiveScenario(null)}
              className="px-2 py-1 rounded text-xs font-bold text-slate-400 hover:text-rose-500 hover:bg-slate-200/50 transition-all cursor-pointer border border-transparent"
            >
              Clear
            </button>
          )}
        </div>

        {/* Grid Status, Officer profile, Refresh & Controls */}
        <div className="flex items-center gap-3">
          {currentUser && (
            <div className="hidden lg:flex flex-col text-right text-[10px] font-mono leading-tight bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
              <span className="text-slate-800 font-bold">{currentUser.name}</span>
              <span className="text-slate-400 text-[8px]">{currentUser.badgeId}</span>
            </div>
          )}

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-[10px] tracking-wider text-slate-600 font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>GRID LINK: SYNCED</span>
          </div>

          <button
            onClick={resetAll}
            className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-sky-600 hover:border-sky-500/40 rounded-lg transition-all cursor-pointer shadow-sm"
            title="Reset Command Center Workspace"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={logoutUser}
            className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-500/40 rounded-lg transition-all cursor-pointer shadow-sm"
            title="De-authorize Connection / Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Command Center Layout (3-Panel Flex grid) */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 z-10 relative">
        {/* Left Panel Wrapper with Collapse Toggle handle */}
        <div className={`relative flex h-full panel-transition shrink-0 ${leftCollapsed ? 'w-12' : 'w-96'}`}>
          <LeftPanel isCollapsed={leftCollapsed} />
          {/* Squeeze Toggle button */}
          <button
            onClick={() => setLeftCollapsed(!leftCollapsed)}
            className="absolute top-1/2 -translate-y-1/2 -right-3.5 z-20 w-7 h-10 bg-white border border-slate-200 hover:border-sky-500 rounded-r-md flex items-center justify-center text-slate-400 hover:text-sky-600 shadow-sm cursor-pointer hover:scale-105 transition-all"
            title={leftCollapsed ? "Expand Left Panel" : "Collapse Left Panel"}
          >
            {leftCollapsed ? <ChevronRight className="w-4.5 h-4.5" /> : <ChevronLeft className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Center Panel: Tabbed Workspace */}
        <CenterPanel />

        {/* Right Panel Wrapper with Collapse Toggle handle */}
        <div className={`relative flex h-full panel-transition shrink-0 ${rightCollapsed ? 'w-12' : 'w-96'}`}>
          {/* Squeeze Toggle button */}
          <button
            onClick={() => setRightCollapsed(!rightCollapsed)}
            className="absolute top-1/2 -translate-y-1/2 -left-3.5 z-20 w-7 h-10 bg-white border border-slate-200 hover:border-sky-500 rounded-l-md flex items-center justify-center text-slate-400 hover:text-sky-600 shadow-sm cursor-pointer hover:scale-105 transition-all"
            title={rightCollapsed ? "Expand Right Panel" : "Collapse Right Panel"}
          >
            {rightCollapsed ? <ChevronLeft className="w-4.5 h-4.5" /> : <ChevronRight className="w-4.5 h-4.5" />}
          </button>
          <RightPanel isCollapsed={rightCollapsed} />
        </div>
      </main>

      {/* Emerging Threat Alert Banner Overlay */}
      {activeScenario === null && (
        <div className="bg-amber-50 border-t border-amber-200 h-6 px-6 z-10 flex items-center justify-between text-[9px] text-amber-800 font-mono">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span>EMERGING THREAT LEVEL: STABLE</span>
            <span className="text-slate-300">|</span>
            <span>Predictive early warnings active for Jayanagar burglary sectors. Patrol dispatched.</span>
          </div>
          <div>BENGALURU CYBER GRID SECURE</div>
        </div>
      )}
    </div>
  );
}
