'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useCrimeStore } from '@/app/store/useCrimeStore';
import { getNetworkGraphData, GraphNode, GraphLink, maskPII } from '@/data/crimeDatabase';

interface SimulatedNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function NetworkGraph() {
  const { activeScenario, role, selectedNode, setSelectedNode, setSelectedFIR, cases } = useCrimeStore();
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<SimulatedNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [hoveredNode, setHoveredNode] = useState<SimulatedNode | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [graphSpacing, setGraphSpacing] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  
  const width = 800;
  const height = 500;

  // Initialize nodes and links when scenario changes
  useEffect(() => {
    const rawData = getNetworkGraphData(activeScenario, cases);
    
    // Position nodes in a circle initially to prevent stacking
    const simNodes: SimulatedNode[] = rawData.nodes.map((node, i) => {
      const angle = (i / rawData.nodes.length) * 2 * Math.PI;
      const radius = 120 + Math.random() * 50;
      return {
        ...node,
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0
      };
    });

    setNodes(simNodes);
    setLinks(rawData.links);
  }, [activeScenario, cases]);

  // Physics Simulation Loop
  useEffect(() => {
    if (nodes.length === 0) return;

    let animId: number;
    
    const tick = () => {
      setNodes((currentNodes) => {
        // Create deep copy for simulation
        const nextNodes = currentNodes.map(n => ({ ...n }));
        
        // 1. Repulsion force between all nodes (Coulomb-like force)
        for (let i = 0; i < nextNodes.length; i++) {
          for (let j = i + 1; j < nextNodes.length; j++) {
            const dx = nextNodes[j].x - nextNodes[i].x;
            const dy = nextNodes[j].y - nextNodes[i].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            // Minimum distance to prevent overlapping
            const minDist = (nextNodes[i].val + nextNodes[j].val) * 2 * (graphSpacing / 100);
            if (dist < minDist) {
              const force = (minDist - dist) * 0.15;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              
              if (nextNodes[j].id !== draggedNodeId) {
                nextNodes[j].x += fx;
                nextNodes[j].y += fy;
              }
              if (nextNodes[i].id !== draggedNodeId) {
                nextNodes[i].x -= fx;
                nextNodes[i].y -= fy;
              }
            } else {
              // Standard repulsion
              const force = (300 * (graphSpacing / 100)) / (dist * dist);
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              
              if (nextNodes[j].id !== draggedNodeId) {
                nextNodes[j].vx += fx;
                nextNodes[j].vy += fy;
              }
              if (nextNodes[i].id !== draggedNodeId) {
                nextNodes[i].vx -= fx;
                nextNodes[i].vy -= fy;
              }
            }
          }
        }

        // 2. Attraction force along links (Hooke's Law spring force)
        links.forEach((link) => {
          const sourceNode = nextNodes.find(n => n.id === link.source);
          const targetNode = nextNodes.find(n => n.id === link.target);
          if (!sourceNode || !targetNode) return;
          
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          
          const springLength = 80 * (graphSpacing / 100);
          const force = (dist - springLength) * 0.035;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (targetNode.id !== draggedNodeId) {
            targetNode.vx -= fx;
            targetNode.vy -= fy;
          }
          if (sourceNode.id !== draggedNodeId) {
            sourceNode.vx += fx;
            sourceNode.vy += fy;
          }
        });

        // 3. Gravity pulling nodes toward the canvas center
        const centerX = width / 2;
        const centerY = height / 2;
        nextNodes.forEach((node) => {
          if (node.id === draggedNodeId) return;

          const dx = centerX - node.x;
          const dy = centerY - node.y;
          node.vx += dx * 0.003;
          node.vy += dy * 0.003;

          // Apply velocity and drag (friction)
          node.x += node.vx;
          node.y += node.vy;
          node.vx *= 0.72;
          node.vy *= 0.72;

          // Keep nodes within canvas boundaries
          node.x = Math.max(node.val, Math.min(width - node.val, node.x));
          node.y = Math.max(node.val, Math.min(height - node.val, node.y));
        });

        return nextNodes;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [nodes.length, links, draggedNodeId, graphSpacing]);

  // Handle Node Drag mechanics
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setDraggedNodeId(id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedNodeId || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = ((e.clientY - rect.top) / rect.height) * height;

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === draggedNodeId
          ? { ...node, x, y, vx: 0, vy: 0 }
          : node
      )
    );
  };

  const handleMouseUpOrLeave = () => {
    setDraggedNodeId(null);
  };

  const handleNodeClick = (node: SimulatedNode) => {
    setSelectedNode(node);
    if (node.type === 'fir') {
      setSelectedFIR(node.details);
    }
  };

  const getNodeColor = (type: string, isSelected: boolean) => {
    if (isSelected) return '#0284c7'; // Glowing Sky Blue for selected
    switch (type) {
      case 'suspect': return '#e11d48'; // Rose Red
      case 'fir': return '#0369a1'; // Sky Blue Dark
      case 'bank_account': return '#d97706'; // Amber Gold
      case 'vehicle': return '#7c3aed'; // Violet
      case 'victim': return '#059669'; // Emerald Green
      default: return '#94a3b8';
    }
  };

  // Helper to check if a link is highlighted
  const isLinkHighlighted = (link: GraphLink) => {
    if (!selectedNode) return true; // Default state: all visible
    return link.source === selectedNode.id || link.target === selectedNode.id;
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedNode(null);
    }
  };

  // Filter nodes and links based on search and selection
  const isSearchActive = searchQuery.trim().length > 0;
  const searchMatchedIds = new Set<string>();
  
  if (isSearchActive) {
    const q = searchQuery.toLowerCase().trim();
    nodes.forEach(node => {
      let match = false;
      if (node.label.toLowerCase().includes(q)) match = true;
      if (node.id.toLowerCase().includes(q)) match = true;
      if (node.details) {
        if (node.details.CaseNo && String(node.details.CaseNo).toLowerCase().includes(q)) match = true;
        if (node.details.CrimeNo && String(node.details.CrimeNo).toLowerCase().includes(q)) match = true;
        if (node.details.AccusedName && String(node.details.AccusedName).toLowerCase().includes(q)) match = true;
        if (node.details.VictimName && String(node.details.VictimName).toLowerCase().includes(q)) match = true;
        if (node.details.HolderName && String(node.details.HolderName).toLowerCase().includes(q)) match = true;
        if (node.details.OwnerName && String(node.details.OwnerName).toLowerCase().includes(q)) match = true;
        if (node.details.RegistrationNo && String(node.details.RegistrationNo).toLowerCase().includes(q)) match = true;
      }
      if (match) {
        searchMatchedIds.add(node.id);
      }
    });
  }

  const visibleNodeIds = new Set<string>();
  
  if (selectedNode) {
    visibleNodeIds.add(selectedNode.id);
    links.forEach(l => {
      if (l.source === selectedNode.id) {
        visibleNodeIds.add(l.target);
      } else if (l.target === selectedNode.id) {
        visibleNodeIds.add(l.source);
      }
    });
  } else if (isSearchActive) {
    searchMatchedIds.forEach(id => {
      visibleNodeIds.add(id);
      links.forEach(l => {
        if (l.source === id) {
          visibleNodeIds.add(l.target);
        } else if (l.target === id) {
          visibleNodeIds.add(l.source);
        }
      });
    });
  } else {
    nodes.forEach(n => visibleNodeIds.add(n.id));
  }

  const isNodeVisible = (node: GraphNode) => visibleNodeIds.has(node.id);
  
  const isLinkVisible = (link: GraphLink) => {
    if (selectedNode) {
      return link.source === selectedNode.id || link.target === selectedNode.id;
    }
    if (isSearchActive) {
      const sourceMatch = searchMatchedIds.has(link.source);
      const targetMatch = searchMatchedIds.has(link.target);
      return (sourceMatch || targetMatch) && visibleNodeIds.has(link.source) && visibleNodeIds.has(link.target);
    }
    return true;
  };

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm">
      {/* Legend Banner */}
      <div className="absolute top-3 left-3 flex flex-wrap gap-3 bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px] text-slate-500 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-600 block shadow-sm" /> Suspect</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-700 block shadow-sm" /> FIR/Case</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-600 block shadow-sm" /> Bank Account</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 block shadow-sm" /> Vehicle</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 block shadow-sm" /> Victim</div>
      </div>

      <div className="absolute top-3 right-3 bg-slate-50/90 border border-slate-200 rounded-lg p-2.5 text-[10px] text-slate-500 z-10 backdrop-blur-sm flex flex-col gap-2 min-w-[200px] shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5 font-medium">
          <span>GRAPH CONTROLS</span>
          {(selectedNode || isSearchActive) && (
            <button 
              onClick={() => { setSelectedNode(null); setSearchQuery(''); }}
              className="text-sky-600 hover:text-sky-800 font-bold cursor-pointer"
            >
              RESET
            </button>
          )}
        </div>
        
        {/* Search Input */}
        <div className="flex flex-col gap-1">
          <span className="font-medium text-slate-500">Search Case / Entity:</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. 220000, Munna Bhai..."
            className="w-full px-2 py-1 bg-white border border-slate-200 rounded focus:outline-none focus:border-sky-500 text-xs font-semibold text-slate-700 placeholder-slate-400"
          />
        </div>

        <div className="flex flex-col gap-1 mt-1 border-t border-slate-200/60 pt-2">
          <div className="flex items-center justify-between font-medium">
            <span>Graph Spacing:</span>
            <span className="font-mono text-slate-800 font-bold">{graphSpacing}%</span>
          </div>
          <input
            type="range"
            min="60"
            max="180"
            step="5"
            value={graphSpacing}
            onChange={(e) => setGraphSpacing(Number(e.target.value))}
            className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600 focus:outline-none"
          />
        </div>
      </div>

      {/* SVG Canvas */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full cursor-grab active:cursor-grabbing select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClick={handleCanvasClick}
      >
        {/* Draw Links */}
        <g>
          {links.map((link, i) => {
            const sourceNode = nodes.find(n => n.id === link.source);
            const targetNode = nodes.find(n => n.id === link.target);
            if (!sourceNode || !targetNode) return null;
            
            const isVisible = isLinkVisible(link);
            if (!isVisible) return null;
            
            const isHighlighted = isLinkHighlighted(link);
            const isTransaction = link.type === 'transacted_with';
            
            return (
              <line
                key={`link-${i}`}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                stroke={isHighlighted ? (isTransaction ? '#d97706' : '#0284c7') : '#cbd5e1'}
                strokeWidth={isHighlighted ? (isTransaction ? 3 : 2) : 0.8}
                strokeDasharray={isTransaction ? "4 4" : undefined}
                className="transition-all duration-300"
              />
            );
          })}
        </g>

        {/* Draw Nodes */}
        <g>
          {nodes.map((node) => {
            const isVisible = isNodeVisible(node);
            if (!isVisible) return null;

            const isSelected = selectedNode?.id === node.id;
            const isHighlighted = !selectedNode || selectedNode.id === node.id || 
              links.some(l => (l.source === node.id && l.target === selectedNode.id) || (l.target === node.id && l.source === selectedNode.id));

            const isAnalyst = role === 'Analyst';
            const labelText = isAnalyst && node.type === 'suspect' ? maskPII(node.label) : node.label;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseDown={(e) => handleMouseDown(e, node.id)}
                onClick={() => handleNodeClick(node)}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer group"
              >
                {/* Node outer pulse/halo */}
                <circle
                  r={node.val + (isSelected ? 6 : 4)}
                  fill="transparent"
                  stroke={getNodeColor(node.type, isSelected)}
                  strokeOpacity={isSelected ? 0.6 : 0.2}
                  strokeWidth={isSelected ? 6 : 2}
                  className={`${isSelected ? 'animate-pulse' : 'group-hover:stroke-opacity-40'} transition-all`}
                />
                
                {/* Node solid shape */}
                {node.type === 'fir' ? (
                  // Rect for FIRs
                  <rect
                    x={-(node.val)}
                    y={-(node.val)}
                    width={node.val * 2}
                    height={node.val * 2}
                    rx={3}
                    fill={getNodeColor(node.type, isSelected)}
                    opacity={isHighlighted ? 1 : 0.35}
                    className="transition-all duration-300 shadow-md"
                  />
                ) : (
                  // Circle for Suspects, Accounts, Vehicles
                  <circle
                    r={node.val}
                    fill={getNodeColor(node.type, isSelected)}
                    opacity={isHighlighted ? 1 : 0.35}
                    className="transition-all duration-300 shadow-md"
                  />
                )}
                
                {/* Text Label */}
                <text
                  dy={node.val + 13}
                  textAnchor="middle"
                  fill={isHighlighted ? "#0f172a" : "#94a3b8"}
                  fontSize={isSelected ? "11px" : "9px"}
                  fontWeight={isSelected ? "bold" : "normal"}
                  className="transition-all duration-300 pointer-events-none"
                >
                  {labelText}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredNode && (
        <div
          className="absolute bottom-4 left-4 bg-white border border-slate-200 rounded-lg p-3 max-w-xs text-xs text-slate-700 shadow-lg pointer-events-none animate-fade-in z-20"
        >
          <div className="font-bold border-b border-slate-100 pb-1.5 mb-1.5 flex items-center justify-between gap-4">
            <span className="text-slate-900">
              {role === 'Analyst' && hoveredNode.type === 'suspect' ? maskPII(hoveredNode.label) : hoveredNode.label}
            </span>
            <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-200">
              {hoveredNode.type}
            </span>
          </div>
          <div className="space-y-1 text-slate-500">
            {hoveredNode.type === 'fir' && (
              <>
                <div><span className="text-slate-400">Major Head:</span> {hoveredNode.details.CrimeMajorHead}</div>
                <div><span className="text-slate-400">Minor Head:</span> {hoveredNode.details.CrimeMinorHead}</div>
                <div><span className="text-slate-400">Station:</span> {hoveredNode.details.PoliceStation}</div>
                <div><span className="text-slate-400">Status:</span> {hoveredNode.details.CaseStatus}</div>
              </>
            )}
            {hoveredNode.type === 'suspect' && (
              <>
                <div><span className="text-slate-400">Age/Gender:</span> {hoveredNode.details.AgeYear} / {hoveredNode.details.Gender}</div>
                <div><span className="text-slate-400">Risk Score:</span> <span className="text-rose-600 font-bold">{hoveredNode.details.RiskScore.overall}%</span></div>
                <div><span className="text-slate-400">M.O:</span> {hoveredNode.details.ModusOperandi.slice(0, 50)}...</div>
              </>
            )}
            {hoveredNode.type === 'bank_account' && (
              <>
                <div><span className="text-slate-400">Holder:</span> {role === 'Analyst' ? maskPII(hoveredNode.details.HolderName) : hoveredNode.details.HolderName}</div>
                <div><span className="text-slate-400">Bank:</span> {hoveredNode.details.BankName}</div>
                <div><span className="text-slate-400">Is Mule Account:</span> {hoveredNode.details.IsMule ? 'YES' : 'NO'}</div>
              </>
            )}
            {hoveredNode.type === 'vehicle' && (
              <>
                <div><span className="text-slate-400">Model:</span> {hoveredNode.details.Color} {hoveredNode.details.MakeModel}</div>
                <div><span className="text-slate-400">Owner:</span> {role === 'Analyst' ? maskPII(hoveredNode.details.OwnerName) : hoveredNode.details.OwnerName}</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
