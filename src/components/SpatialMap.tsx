'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import { MOCK_FIR_DATABASE, FIR, maskPII, LOCATION_COORDINATES } from '@/data/crimeDatabase';
import L from 'leaflet';

export default function SpatialMap() {
  const { activeScenario, role, filters, setFilters, setSelectedFIR } = useCrimeStore();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const heatOverlayRef = useRef<L.Circle | null>(null);
  
  const [activeOverlay, setActiveOverlay] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    // Create Leaflet map instance centered on Bengaluru
    const map = L.map(mapContainerRef.current, {
      center: [12.95, 77.64],
      zoom: 12,
      zoomControl: true,
      minZoom: 10,
      maxZoom: 16
    });

    // Dark Matter tile layer matches command center theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers based on active scenario, roles, and filters
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    // Clear existing markers
    layer.clearLayers();
    if (heatOverlayRef.current) {
      heatOverlayRef.current.remove();
      heatOverlayRef.current = null;
    }

    // Filter database
    const filteredCases = MOCK_FIR_DATABASE.filter((c) => {
      // 1. Scenario filter
      if (activeScenario === 1 && !["104430006202600001", "104430006202600002"].includes(c.CrimeNo)) {
        return false;
      }
      if (activeScenario === 2 && c.CrimeNo !== "104430006202600010") {
        return false;
      }
      if (activeScenario === 3 && !["104430006202600020", "104430006202600021", "104430006202600023"].includes(c.CrimeNo)) {
        return false;
      }

      // 2. Crime Type filter
      if (filters.crimeType !== 'all' && c.CrimeMajorHead.toLowerCase() !== filters.crimeType.toLowerCase()) {
        return false;
      }

      // 3. Severity/Gravity filter
      if (filters.severity !== 'all' && c.GravityOffence.toLowerCase() !== filters.severity.toLowerCase()) {
        return false;
      }

      // 4. Temporal filter (day/night based on incident hour)
      if (filters.timeRange !== 'all') {
        const time = new Date(c.IncidentFromDate);
        const hour = time.getHours();
        const isNight = hour >= 18 || hour < 6;
        if (filters.timeRange === 'night' && !isNight) return false;
        if (filters.timeRange === 'day' && isNight) return false;
      }

      return true;
    });

    // Plot cases on map
    filteredCases.forEach((item) => {
      const isHeinous = item.GravityOffence === 'Heinous';
      const color = isHeinous ? '#f43f5e' : '#38bdf8'; // Rose for Heinous, Cyan for Non-Heinous
      
      const marker = L.circleMarker([item.latitude, item.longitude], {
        radius: isHeinous ? 10 : 7,
        fillColor: color,
        color: '#ffffff',
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.6
      });

      // Interactive Popup
      const isAnalyst = role === 'Analyst';
      const facts = isAnalyst ? maskPII(item.BriefFacts) : item.BriefFacts;
      const complainantName = isAnalyst ? maskPII(item.Complainant.ComplainantName) : item.Complainant.ComplainantName;

      const popupContent = `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
          <h4 style="margin: 0 0 5px 0; color: ${color}; font-weight: bold;">
            FIR No: ${item.CaseNo} (${item.GravityOffence})
          </h4>
          <div style="margin-bottom: 3px;"><strong>Station:</strong> ${item.PoliceStation}</div>
          <div style="margin-bottom: 3px;"><strong>Offence:</strong> ${item.CrimeMinorHead} (${item.CrimeMajorHead})</div>
          <div style="margin-bottom: 3px;"><strong>Complainant:</strong> ${complainantName}</div>
          <div style="margin-top: 5px; color: #cbd5e1; max-height: 80px; overflow-y: auto;">
            <strong>Facts:</strong> ${facts.slice(0, 120)}...
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      
      marker.on('click', () => {
        setSelectedFIR(item);
      });

      marker.addTo(layer);
    });

    // Draw predictive threat hotspots when overlay is active
    if (activeOverlay) {
      if (activeScenario === 1 || activeScenario === null) {
        // Koramangala Skimming Prediction Area
        heatOverlayRef.current = L.circle([LOCATION_COORDINATES.Koramangala.lat, LOCATION_COORDINATES.Koramangala.lng], {
          radius: 400,
          color: '#f43f5e',
          fillColor: '#f43f5e',
          fillOpacity: 0.15,
          weight: 1,
          dashArray: '5, 5'
        }).addTo(map);
      } else if (activeScenario === 3) {
        // Jayanagar Burglary Prediction Area
        heatOverlayRef.current = L.circle([LOCATION_COORDINATES.Jayanagar.lat, LOCATION_COORDINATES.Jayanagar.lng], {
          radius: 500,
          color: '#f59e0b', // Yellow hotspot
          fillColor: '#f59e0b',
          fillOpacity: 0.15,
          weight: 1,
          dashArray: '5, 5'
        }).addTo(map);
      }
    }

    // Pan map to fit markers
    if (filteredCases.length > 0) {
      const group = L.featureGroup(layer.getLayers());
      map.fitBounds(group.getBounds().pad(0.3));
    } else {
      // Zoom back to default city view
      map.setView([12.95, 77.64], 12);
    }

  }, [activeScenario, filters, role, activeOverlay]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950/60 rounded-xl border border-slate-800 p-4 gap-4">
      {/* Map Header with Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <h3 className="text-sm font-semibold tracking-wider text-slate-300">
            GIS Spatial Analytics Engine
          </h3>
        </div>

        {/* Dynamic Filters Bar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={filters.crimeType}
            onChange={(e) => setFilters({ crimeType: e.target.value })}
            className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300 focus:outline-none focus:border-neon-cyan cursor-pointer"
          >
            <option value="all">All Crime Heads</option>
            <option value="cyber crime">Cyber Crime</option>
            <option value="theft">Theft</option>
            <option value="robbery">Robbery</option>
            <option value="violence">Violence</option>
          </select>

          <select
            value={filters.timeRange}
            onChange={(e) => setFilters({ timeRange: e.target.value })}
            className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300 focus:outline-none focus:border-neon-cyan cursor-pointer"
          >
            <option value="all">All Hours</option>
            <option value="day">Day Shift (06:00 - 18:00)</option>
            <option value="night">Night Shift (18:00 - 06:00)</option>
          </select>

          <button
            onClick={() => setActiveOverlay(!activeOverlay)}
            className={`px-3 py-1.5 rounded border transition-all cursor-pointer ${
              activeOverlay 
                ? 'bg-rose-500/25 border-rose-500 text-neon-rose font-medium' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Predictive Hotspots: {activeOverlay ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Warning Banner */}
      {activeOverlay && (
        <div className="bg-rose-950/40 border border-rose-800/40 text-neon-rose p-2.5 rounded-lg text-[11px] flex items-center justify-between gap-3 animate-pulse glow-rose/10">
          <div className="flex items-center gap-2 font-semibold">
            <span>[WARNING: PREDICTIVE THREAT RUNNING]</span>
            <span className="text-slate-400 font-normal">
              ATM Skimming vectors project 85% probability in Koramangala between 11PM-3AM this weekend. Increase patrolling.
            </span>
          </div>
        </div>
      )}

      {/* Map Container Element */}
      <div 
        ref={mapContainerRef} 
        className="flex-1 w-full rounded-lg border border-slate-800 relative z-0" 
        style={{ minHeight: "360px" }}
      />
    </div>
  );
}
