import { useState } from 'react';
import type { ArchitectureDiagram, DiagramNode } from '../types/curriculum';

interface InteractiveDiagramProps {
  diagram: ArchitectureDiagram;
}

const LAYER_STYLES: Record<
  DiagramNode['layer'],
  { label: string; stroke: string; fill: string; textClass: string }
> = {
  probabilistic: {
    label: 'Probabilistic (LLM)',
    stroke: '#38bdf8',
    fill: '#0f2136',
    textClass: 'text-sky-300',
  },
  deterministic: {
    label: 'Deterministic Code',
    stroke: '#818cf8',
    fill: '#151b33',
    textClass: 'text-indigo-300',
  },
  security: {
    label: 'Security & Policy',
    stroke: '#f59e0b',
    fill: '#231b10',
    textClass: 'text-amber-300',
  },
  tool: {
    label: 'Tool / Sandbox',
    stroke: '#10b981',
    fill: '#0d231d',
    textClass: 'text-emerald-300',
  },
  data: {
    label: 'Data / Memory / Audit',
    stroke: '#94a3b8',
    fill: '#131d2d',
    textClass: 'text-slate-300',
  },
  user: {
    label: 'User / External Boundary',
    stroke: '#cbd5e1',
    fill: '#172033',
    textClass: 'text-slate-200',
  },
};

function getAnchor(node: DiagramNode, target: DiagramNode) {
  const w1 = node.width ?? 150;
  const h1 = node.height ?? 76;
  const w2 = target.width ?? 150;
  const h2 = target.height ?? 76;

  const cx1 = node.x + w1 / 2;
  const cy1 = node.y + h1 / 2;
  const cx2 = target.x + w2 / 2;
  const cy2 = target.y + h2 / 2;

  const dx = cx2 - cx1;
  const dy = cy2 - cy1;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return {
      x1: dx >= 0 ? node.x + w1 : node.x,
      y1: cy1,
      x2: dx >= 0 ? target.x : target.x + w2,
      y2: cy2,
    };
  }
  return {
    x1: cx1,
    y1: dy >= 0 ? node.y + h1 : node.y,
    x2: cx2,
    y2: dy >= 0 ? target.y : target.y + h2,
  };
}

export function InteractiveDiagram({ diagram }: InteractiveDiagramProps) {
  const [selectedId, setSelectedId] = useState<string>(diagram.nodes[0]?.id ?? '');
  const nodeMap = Object.fromEntries(diagram.nodes.map((n) => [n.id, n]));
  const selectedNode = nodeMap[selectedId] ?? diagram.nodes[0];

  const usedLayers = Array.from(new Set(diagram.nodes.map((n) => n.layer)));

  return (
    <section
      id={diagram.id}
      aria-label={`Interactive architecture diagram: ${diagram.title}`}
      className="my-8 rounded-lg border border-slate-800 bg-[#0d1424] overflow-hidden"
    >
      {/* Header */}
      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-slate-100">{diagram.title}</h3>
          <span className="text-xs text-slate-400">
            {diagram.category} · Click any component to inspect
          </span>
        </div>
        <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{diagram.summary}</p>
        {/* Accessible Layer Legend (explicit text + border color) */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
          {usedLayers.map((layer) => {
            const st = LAYER_STYLES[layer];
            return (
              <span key={layer} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-xs border"
                  style={{ borderColor: st.stroke, backgroundColor: st.fill }}
                  aria-hidden="true"
                />
                <span>{st.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG Stage */}
      <div className="overflow-x-auto bg-[#080d18] p-4">
        {(() => {
          const hasDashedFeedback = diagram.edges.some((e) => e.dashed);
          const maxNodeBottom = Math.max(
            ...diagram.nodes.map((n) => n.y + (n.height ?? 76)),
            diagram.viewBoxHeight - 20
          );
          const effectiveHeight = hasDashedFeedback
            ? Math.max(diagram.viewBoxHeight, maxNodeBottom + 54)
            : diagram.viewBoxHeight;

          const computedEdges = diagram.edges.map((edge, idx) => {
            const fromNode = nodeMap[edge.from];
            const toNode = nodeMap[edge.to];
            if (!fromNode || !toNode) return null;
            const { x1, y1, x2, y2 } = getAnchor(fromNode, toNode);
            const isRelated = edge.from === selectedId || edge.to === selectedId;
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;

            let d: string;
            let labelX = midX;
            let labelY = midY;

            if (edge.dashed) {
              // Route feedback arcs cleanly below all nodes so labels never intersect boxes
              const bottomRailY = maxNodeBottom + 34;
              const startX = fromNode.x + (fromNode.width ?? 150) / 2;
              const startY = fromNode.y + (fromNode.height ?? 76);
              const endX = toNode.x + (toNode.width ?? 150) / 2;
              const endY = toNode.y + (toNode.height ?? 76);
              d = `M ${startX} ${startY} L ${startX} ${bottomRailY} L ${endX} ${bottomRailY} L ${endX} ${endY}`;
              labelX = (startX + endX) / 2;
              labelY = bottomRailY;
            } else {
              d = `M ${x1} ${y1} L ${x2} ${y2}`;
              const isShortHorizontal = Math.abs(x2 - x1) < 95 && Math.abs(y2 - y1) < 20;
              if (isShortHorizontal) {
                // Place label just above the node seam so it sits cleanly in open whitespace
                labelY = Math.min(fromNode.y, toNode.y) - 10;
              } else {
                labelY = midY;
              }
            }

            return { edge, idx, d, isRelated, labelX, labelY };
          });

          return (
            <svg
              viewBox={`0 0 ${diagram.viewBoxWidth} ${effectiveHeight}`}
              className="w-full min-w-[640px] h-auto select-none"
              role="img"
              aria-label={diagram.title}
            >
              <defs>
                <marker
                  id={`arrow-${diagram.id}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                </marker>
                <marker
                  id={`arrow-active-${diagram.id}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                </marker>
              </defs>

              {/* Layer 1: Edge paths */}
              {computedEdges.map((item) => {
                if (!item) return null;
                return (
                  <path
                    key={`edge-path-${item.edge.from}-${item.edge.to}-${item.idx}`}
                    d={item.d}
                    fill="none"
                    stroke={item.isRelated ? '#38bdf8' : '#475569'}
                    strokeWidth={item.isRelated ? 2 : 1.5}
                    strokeDasharray={item.edge.dashed ? '5 4' : undefined}
                    markerEnd={`url(#${item.isRelated ? `arrow-active-${diagram.id}` : `arrow-${diagram.id}`})`}
                  />
                );
              })}

              {/* Layer 2: Clickable Nodes */}
              {diagram.nodes.map((node) => {
                const st = LAYER_STYLES[node.layer];
                const w = node.width ?? 150;
                const h = node.height ?? 76;
                const isSelected = node.id === selectedId;
                return (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${node.label}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={w}
                      height={h}
                      rx={8}
                      fill={st.fill}
                      stroke={isSelected ? '#38bdf8' : st.stroke}
                      strokeWidth={isSelected ? 2.5 : 1.25}
                    />
                    <text
                      x={node.x + w / 2}
                      y={node.y + h / 2 - 6}
                      textAnchor="middle"
                      className="fill-slate-100 text-[12px] font-semibold"
                    >
                      {node.label}
                    </text>
                    <text
                      x={node.x + w / 2}
                      y={node.y + h / 2 + 13}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {node.shortRole}
                    </text>
                  </g>
                );
              })}

              {/* Layer 3: Edge Labels on top with crisp dark pill backdrop */}
              {computedEdges.map((item) => {
                if (!item || !item.edge.label) return null;
                const pillWidth = Math.max(58, item.edge.label.length * 6.4 + 14);
                const pillHeight = 18;
                return (
                  <g
                    key={`edge-label-${item.edge.from}-${item.edge.to}-${item.idx}`}
                    className="pointer-events-none"
                  >
                    <rect
                      x={item.labelX - pillWidth / 2}
                      y={item.labelY - pillHeight / 2}
                      width={pillWidth}
                      height={pillHeight}
                      rx={4}
                      fill="#080d18"
                      fillOpacity={0.96}
                      stroke={item.isRelated ? '#0ea5e9' : '#1e293b'}
                      strokeWidth={1}
                    />
                    <text
                      x={item.labelX}
                      y={item.labelY + 3.5}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        item.isRelated ? 'fill-sky-300' : 'fill-slate-300'
                      }`}
                    >
                      {item.edge.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          );
        })()}
      </div>

      {/* Component Selector Strip (keyboard & mobile accessible) + Inspector Panel */}
      {selectedNode && (
        <div className="border-t border-slate-800 px-5 py-4" data-testid={`diagram-inspector-${diagram.id}`}>
          <div className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-slate-800/70">
            {diagram.nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={n.id === selectedNode.id}
                onClick={() => setSelectedId(n.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  n.id === selectedNode.id
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-500/50'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-baseline gap-2 mb-1.5">
                <h4 className="font-display text-sm font-semibold text-slate-100">
                  {selectedNode.label}
                </h4>
                <span className="text-xs text-slate-500">·</span>
                <span className={`text-xs font-medium ${LAYER_STYLES[selectedNode.layer].textClass}`}>
                  {LAYER_STYLES[selectedNode.layer].label}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{selectedNode.explanation}</p>
              <p className="mt-3 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Interface Contract: </span>
                <code className="font-mono text-sky-300">{selectedNode.interfaces}</code>
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="font-semibold text-slate-200 mb-1">Key Responsibilities</div>
                <ul className="space-y-1 text-slate-400 list-disc pl-4">
                  {selectedNode.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-300 mb-1">Failure &amp; Security Controls</div>
                <ul className="space-y-1 text-slate-400 list-disc pl-4">
                  {selectedNode.failureControls.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
