'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import NetworkGraph from './NetworkGraph';
import MoneyTrail from './MoneyTrail';
import { GitBranch, Map, Share2 } from 'lucide-react';

// Dynamically load Leaflet Map component client-side to prevent Next.js SSR build errors
const SpatialMap = dynamic(() => import('./SpatialMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[360px] flex items-center justify-center bg-slate-950/60 rounded-xl border border-slate-800">
      <div className="text-slate-400 text-sm flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-cyan-500 animate-ping" />
        Initializing GIS Mapping Context...
      </div>
    </div>
  )
});

export default function CenterPanel() {
  const { activeTab, setActiveTab } = useCrimeStore();

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900/40 p-4 gap-4 overflow-y-auto">
      {/* Workspace Tabs Bar */}
      <div className="flex items-center justify-between bg-slate-950/40 border border-slate-800/80 rounded-xl p-2 backdrop-blur-md">
        <div className="flex items-center gap-1.5 pl-2">
          <Share2 className="w-4 h-4 text-neon-cyan" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Visual Analytics Workspace
          </span>
        </div>

        <div className="flex gap-1">
          {/* Tab 1: Network Graph */}
          <button
            onClick={() => setActiveTab('network')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'network'
                ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Entity Network Graph
          </button>

          {/* Tab 2: Spatial GIS Map */}
          <button
            onClick={() => setActiveTab('gis')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'gis'
                ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            GIS Hotspot Map
          </button>

          {/* Tab 3: Money Trail */}
          <button
            onClick={() => setActiveTab('trail')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'trail'
                ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Financial money Flow
          </button>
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
