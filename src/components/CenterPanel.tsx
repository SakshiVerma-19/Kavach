'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import NetworkGraph from './NetworkGraph';
import MoneyTrail from './MoneyTrail';
import { GitBranch, Map, Share2, Info, X } from 'lucide-react';

// Dynamically load Leaflet Map component client-side to prevent Next.js SSR build errors
const SpatialMap = dynamic(() => import('./SpatialMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[360px] flex items-center justify-center bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="text-slate-400 text-xs flex items-center gap-2 font-medium">
        <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping" />
        Initializing GIS Mapping Context...
      </div>
    </div>
  )
});

export default function CenterPanel() {
  const { activeTab, setActiveTab } = useCrimeStore();
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 p-4 gap-4 overflow-y-auto">
      
      {/* Workspace Tabs Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2 shadow-sm">
          <div className="flex items-center gap-2 pl-2">
            <Share2 className="w-4.5 h-4.5 text-sky-600" />
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">
              Visual Workspace
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Info Button */}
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
                <div className="absolute right-0 top-9 z-30 w-80 p-3.5 bg-white border border-slate-200 text-slate-700 rounded-lg shadow-xl animate-fade-in text-xs font-semibold leading-relaxed pointer-events-none text-left">
                  <span className="font-bold text-sky-700 uppercase text-[9px] tracking-wider block mb-1">
                    Workspace Capability: Visual Analytics
                  </span>
                  Features three operational interfaces:
                  <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 text-[11px]">
                    <li><strong>Entity Graph:</strong> Custom Verlet physics simulation displaying links between FIRs, suspects, accounts, and vehicles.</li>
                    <li><strong>GIS Map:</strong> Leaflet light tiles plotting crime coordinates with early-warning predictive threat polygons.</li>
                    <li><strong>Money Trail:</strong> Interactive financial flow mapping the transfer of stolen crypto funds through shell layering accounts.</li>
                  </ul>
                </div>
              )}
            </div>

            {/* Tab 1: Network Graph */}
            <button
              onClick={() => setActiveTab('network')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'network'
                  ? 'bg-sky-500/10 text-sky-700 border border-sky-200 shadow-inner'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Entity Graph
            </button>

            {/* Tab 2: Spatial GIS Map */}
            <button
              onClick={() => setActiveTab('gis')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'gis'
                  ? 'bg-sky-500/10 text-sky-700 border border-sky-200 shadow-inner'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              GIS Map
            </button>

            {/* Tab 3: Money Trail */}
            <button
              onClick={() => setActiveTab('trail')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'trail'
                  ? 'bg-sky-500/10 text-sky-700 border border-sky-200 shadow-inner'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              Money Trail
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Tab Render Content */}
      <div className="flex-1 min-h-0">
        {activeTab === 'network' && <NetworkGraph />}
        {activeTab === 'gis' && <SpatialMap />}
        {activeTab === 'trail' && <MoneyTrail />}
      </div>
    </div>
  );
}
