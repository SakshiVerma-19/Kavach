'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import { maskPII, LOCATION_COORDINATES, getScenarioCrimeNos } from '@/data/crimeDatabase';
import L from 'leaflet';

/** Escape HTML special chars for safe injection into Leaflet HTML strings. */
const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export default function SpatialMap() {
  const { activeScenario, role, filters, setFilters, setSelectedFIR, cases } = useCrimeStore();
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

    // CartoDB Positron tile layer matches modern light theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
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
    const filteredCases = cases.filter((c) => {
      // 1. Scenario filter
      if (activeScenario !== null) {
        const scenarioNos = getScenarioCrimeNos(activeScenario, cases);
        if (!scenarioNos.includes(c.CrimeNo)) {
          return false;
        }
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
      const color = isHeinous ? '#e11d48' : '#0284c7'; // Rose Red for Heinous, Sky Blue for Non-Heinous
      
      const marker = L.circleMarker([item.latitude, item.longitude], {
        radius: isHeinous ? 9 : 6,
        fillColor: color,
        color: '#ffffff',
        weight: 1.5,
        opacity: 0.9,
        fillOpacity: 0.7
      });

      // Interactive Popup
      const isAnalyst = role === 'Analyst';
      const facts = isAnalyst ? maskPII(item.BriefFacts) : item.BriefFacts;
      const complainantName = isAnalyst ? maskPII(item.Complainant.ComplainantName) : item.Complainant.ComplainantName;

      // Leaflet renders string popups as HTML. Escape ALL data-derived values
      // to prevent stored-XSS via DB content; `color` is a hardcoded constant.
      const popupContent = `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px; color: #1e293b;">
          <h4 style="margin: 0 0 5px 0; color: ${color}; font-weight: bold; font-size: 12px;">
            FIR No: ${escapeHtml(item.CaseNo)} (${escapeHtml(item.GravityOffence)})
          </h4>
          <div style="margin-bottom: 3px; font-weight: 500;"><strong>Station:</strong> ${escapeHtml(item.PoliceStation)}</div>
          <div style="margin-bottom: 3px; font-weight: 500;"><strong>Offence:</strong> ${escapeHtml(item.CrimeMinorHead)} (${escapeHtml(item.CrimeMajorHead)})</div>
          <div style="margin-bottom: 3px; font-weight: 500;"><strong>Complainant:</strong> ${escapeHtml(complainantName)}</div>
          <div style="margin-top: 5px; color: #475569; max-height: 80px; overflow-y: auto; border-t: 1px solid #cbd5e1; pt: 5px;">
            <strong>Facts:</strong> ${escapeHtml(facts.slice(0, 120))}...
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
          color: '#e11d48',
          fillColor: '#e11d48',
          fillOpacity: 0.1,
          weight: 1,
          dashArray: '5, 5'
        }).addTo(map);
      } else if (activeScenario === 3) {
        // Jayanagar Burglary Prediction Area
        heatOverlayRef.current = L.circle([LOCATION_COORDINATES.Jayanagar.lat, LOCATION_COORDINATES.Jayanagar.lng], {
          radius: 500,
          color: '#d97706', // Yellow hotspot
          fillColor: '#d97706',
          fillOpacity: 0.1,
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

  }, [activeScenario, filters, role, activeOverlay, cases, setSelectedFIR]);

  return (
    <div className="w-full h-full flex flex-col bg-white rounded-xl border border-slate-200 p-4 gap-4 shadow-sm">
      {/* Map Header with Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="text-xs font-bold tracking-widest text-slate-700 uppercase">
            GIS Spatial Analytics
          </h3>
        </div>

        {/* Dynamic Filters Bar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={filters.crimeType}
            onChange={(e) => setFilters({ crimeType: e.target.value })}
            className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-600 focus:outline-none focus:border-sky-500 cursor-pointer shadow-sm text-[11px]"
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
            className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-600 focus:outline-none focus:border-sky-500 cursor-pointer shadow-sm text-[11px]"
          >
            <option value="all">All Hours</option>
            <option value="day">Day Shift (06:00 - 18:00)</option>
            <option value="night">Night Shift (18:00 - 06:00)</option>
          </select>

          <button
            onClick={() => setActiveOverlay(!activeOverlay)}
            className={`px-3 py-1.5 rounded border transition-all cursor-pointer text-[11px] font-bold ${
              activeOverlay 
                ? 'bg-rose-55 border-rose-200 text-rose-700 bg-rose-50' 
                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            Predictive Hotspots: {activeOverlay ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Warning Banner */}
      {activeOverlay && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 p-2.5 rounded-lg text-[10px] flex items-center justify-between gap-3 shadow-inner">
          <div className="flex items-center gap-2 font-bold leading-normal">
            <span>[WARNING: PREDICTIVE THREAT RUNNING]</span>
            <span className="text-slate-500 font-normal">
              ATM Skimming vectors project 85% probability in Koramangala this weekend. Patrol units dispatched.
            </span>
          </div>
        </div>
      )}

      {/* Map Container Element */}
      <div 
        ref={mapContainerRef} 
        className="flex-1 w-full rounded-lg border border-slate-200 relative z-0 shadow-inner" 
        style={{ minHeight: "360px" }}
      />
    </div>
  );
}
