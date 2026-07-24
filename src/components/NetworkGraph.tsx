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
  const { activeScenario, role, selectedNode, setSelectedNode, setSelectedFIR } = useCrimeStore();
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<SimulatedNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [hoveredNode, setHoveredNode] = useState<SimulatedNode | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  
  const width = 800;
  const height = 500;

  // Initialize nodes and links when scenario changes
  useEffect(() => {
    const rawData = getNetworkGraphData(activeScenario);
    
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
  }, [activeScenario]);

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
            const n1 = nextNodes[i];
            const n2 = nextNodes[j];
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            // Push threshold
            if (dist < 180) {
              const force = (180 - dist) * 0.08;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              
              if (n1.id !== draggedNodeId) {
                n1.vx -= fx;
                n1.vy -= fy;
              }
              if (n2.id !== draggedNodeId) {
                n2.vx += fx;
                n2.vy += fy;
              }
            }
          }
        }

        // 2. Attraction force along links (Hooke's Law spring force)
        links.forEach(link => {
          const sourceNode = nextNodes.find(n => n.id === link.source);
          const targetNode = nextNodes.find(n => n.id === link.target);
          if (!sourceNode || !targetNode) return;

          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          
          // Desired link length
          const targetDist = 90;
          const springStrength = 0.04;
          const force = (dist - targetDist) * springStrength;
          
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (sourceNode.id !== draggedNodeId) {
            sourceNode.vx += fx;
            sourceNode.vy += fy;
          }
          if (targetNode.id !== draggedNodeId) {
            targetNode.vx -= fx;
            targetNode.vy -= fy;
          }
        });

        // 3. Central gravity pulling nodes to the center
        const centerX = width / 2;
        const centerY = height / 2;
        nextNodes.forEach(node => {
          if (node.id === draggedNodeId) return;
          
          const dx = centerX - node.x;
          const dy = centerY - node.y;
          node.vx += dx * 0.015;
          node.vy += dy * 0.015;
        });

        // 4. Apply velocities & friction (damping)
        nextNodes.forEach(node => {
          if (node.id === draggedNodeId) return;
          
          node.x += node.vx;
          node.y += node.vy;
          
          // Friction
          node.vx *= 0.72;
          node.vy *= 0.72;

          // Keep within container bounds
          const padding = 30;
          if (node.x < padding) { node.x = padding; node.vx = 0; }
          if (node.x > width - padding) { node.x = width - padding; node.vx = 0; }
          if (node.y < padding) { node.y = padding; node.vy = 0; }
          if (node.y > height - padding) { node.y = height - padding; node.vy = 0; }
        });

        return nextNodes;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [nodes.length, links, draggedNodeId]);

  // Handle Drag Events
  const handleMouseDown = (e: React.MouseEvent<any>, nodeId: string) => {
    setDraggedNodeId(nodeId);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggedNodeId) return;
    
    // Calculate cursor position inside SVG
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = ((e.clientY - rect.top) / rect.height) * height;

    setNodes(currentNodes => 
      currentNodes.map(node => 
        node.id === draggedNodeId ? { ...node, x, y, vx: 0, vy: 0 } : node
      )
    );
  };

  const handleMouseUpOrLeave = () => {
    setDraggedNodeId(null);
  };

  const handleNodeClick = (node: SimulatedNode) => {
    setSelectedNode(node);
    
    // If it's a Case/FIR, select it in the store
    if (node.type === 'fir') {
      setSelectedFIR(node.details);
    }
  };

  // Node Color mapping
  const getNodeColor = (type: string, isSelected: boolean) => {
    if (isSelected) return '#38bdf8'; // Cyan border on selection
    
    switch (type) {
      case 'fir': return '#0284c7'; // Deep Blue
      case 'suspect': return '#e11d48'; // Rose Red
      case 'bank_account': return '#d97706'; // Amber/Gold
      case 'vehicle': return '#7c3aed'; // Purple
      case 'victim': return '#059669'; // Emerald
      default: return '#4b5563';
    }
  };

  // Helper to check if a link is highlighted
  const isLinkHighlighted = (link: GraphLink) => {
    if (!selectedNode) return true; // Default state: all visible
    return link.source === selectedNode.id || link.target === selectedNode.id;
  };

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col">
      {/* Legend Banner */}
      <div className="absolute top-3 left-3 flex flex-wrap gap-3 bg-slate-900/90 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-400 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-600 block shadow-sm shadow-rose-500/50" /> Suspect</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-600 block shadow-sm shadow-sky-500/50" /> FIR/Case</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-600 block shadow-sm shadow-amber-500/50" /> Bank Account</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 block shadow-sm shadow-violet-500/50" /> Vehicle</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 block shadow-sm shadow-emerald-500/50" /> Victim</div>
      </div>

      <div className="absolute top-3 right-3 bg-slate-900/90 border border-slate-800 rounded-lg px-2 py-1 text-[10px] text-slate-400 z-10 backdrop-blur-sm">
        Click to Inspect • Drag to Re-organize
      </div>

      {/* SVG Canvas */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full cursor-grab active:cursor-grabbing select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
      >
        {/* Draw Links */}
        <g>
          {links.map((link, i) => {
            const sourceNode = nodes.find(n => n.id === link.source);
            const targetNode = nodes.find(n => n.id === link.target);
            if (!sourceNode || !targetNode) return null;
            
            const isHighlighted = isLinkHighlighted(link);
            const isTransaction = link.type === 'transacted_with';
            
            return (
              <line
                key={`link-${i}`}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                stroke={isHighlighted ? (isTransaction ? '#fbbf24' : '#64748b') : '#1e293b'}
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
                  fill={isHighlighted ? "#f8fafc" : "#64748b"}
                  fontSize={isSelected ? "11px" : "9px"}
                  fontWeight={isSelected ? "bold" : "normal"}
                  className="transition-all duration-300 pointer-events-none drop-shadow-md"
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
          className="absolute bottom-4 left-4 bg-slate-900/95 border border-slate-800 rounded-lg p-3 max-w-xs text-xs text-slate-300 shadow-lg pointer-events-none backdrop-blur-md glow-cyan/15 animate-fade-in z-20"
        >
          <div className="font-bold border-b border-slate-800 pb-1.5 mb-1.5 flex items-center justify-between gap-4">
            <span className="text-white">
              {role === 'Analyst' && hoveredNode.type === 'suspect' ? maskPII(hoveredNode.label) : hoveredNode.label}
            </span>
            <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              {hoveredNode.type}
            </span>
          </div>
          <div className="space-y-1 text-slate-400">
            {hoveredNode.type === 'fir' && (
              <>
                <div><span className="text-slate-500">Major Head:</span> {hoveredNode.details.CrimeMajorHead}</div>
                <div><span className="text-slate-500">Minor Head:</span> {hoveredNode.details.CrimeMinorHead}</div>
                <div><span className="text-slate-500">Station:</span> {hoveredNode.details.PoliceStation}</div>
                <div><span className="text-slate-500">Status:</span> {hoveredNode.details.CaseStatus}</div>
              </>
            )}
            {hoveredNode.type === 'suspect' && (
              <>
                <div><span className="text-slate-500">Age/Gender:</span> {hoveredNode.details.AgeYear} / {hoveredNode.details.Gender}</div>
                <div><span className="text-slate-500">Risk Score:</span> <span className="text-rose-400 font-bold">{hoveredNode.details.RiskScore.overall}%</span></div>
                <div><span className="text-slate-500">M.O:</span> {hoveredNode.details.ModusOperandi.slice(0, 50)}...</div>
              </>
            )}
            {hoveredNode.type === 'bank_account' && (
              <>
                <div><span className="text-slate-500">Holder:</span> {role === 'Analyst' ? maskPII(hoveredNode.details.HolderName) : hoveredNode.details.HolderName}</div>
                <div><span className="text-slate-500">Bank:</span> {hoveredNode.details.BankName}</div>
                <div><span className="text-slate-500">Is Mule Account:</span> {hoveredNode.details.IsMule ? 'YES' : 'NO'}</div>
              </>
            )}
            {hoveredNode.type === 'vehicle' && (
              <>
                <div><span className="text-slate-500">Model:</span> {hoveredNode.details.Color} {hoveredNode.details.MakeModel}</div>
                <div><span className="text-slate-500">Owner:</span> {role === 'Analyst' ? maskPII(hoveredNode.details.OwnerName) : hoveredNode.details.OwnerName}</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
