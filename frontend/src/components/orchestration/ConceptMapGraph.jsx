import React from 'react';
import { WORKFLOW_NODES, WORKFLOW_EDGES } from '../../services/multiAgentService';

const NODE_W = 190;
const NODE_H = 82;

function layoutDynamicGraph(rawNodes, rawEdges) {
  const levels = new Map();
  for (const n of rawNodes) {
    const lvl = Number.isFinite(n.level) ? n.level : n.id === 'coordinator' ? 0 : 1;
    if (!levels.has(lvl)) levels.set(lvl, []);
    levels.get(lvl).push(n);
  }

  const maxPerRow = Math.max(1, ...Array.from(levels.values()).map((arr) => arr.length));
  const colGap = 40;
  const rowGap = 150;
  const padX = 36;
  const padY = 36;
  const canvasW = Math.max(900, maxPerRow * NODE_W + Math.max(0, maxPerRow - 1) * colGap + padX * 2);
  const numLevels = Math.max(2, levels.size);
  const canvasH = Math.max(360, numLevels * rowGap + padY * 2);

  const positioned = [];
  const sortedLevels = Array.from(levels.keys()).sort((a, b) => a - b);
  for (const lvl of sortedLevels) {
    const row = levels.get(lvl);
    const totalW = row.length * NODE_W + Math.max(0, row.length - 1) * colGap;
    const startX = (canvasW - totalW) / 2;
    const y = padY + lvl * rowGap;
    row.forEach((n, idx) => {
      positioned.push({
        ...n,
        x: Math.round(startX + idx * (NODE_W + colGap)),
        y: Math.round(y)
      });
    });
  }

  return {
    nodes: positioned,
    edges: rawEdges,
    canvasW,
    canvasH
  };
}

function getEdgeGeometry(fromNode, toNode) {
  const x1 = fromNode.x + NODE_W / 2;
  const y1 = fromNode.y + NODE_H / 2;
  const x2 = toNode.x + NODE_W / 2;
  const y2 = toNode.y + NODE_H / 2;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;

  const padStart = 42;
  const padEnd = 46;
  const sx = x1 + (dx / dist) * padStart;
  const sy = y1 + (dy / dist) * padStart;
  const ex = x2 - (dx / dist) * padEnd;
  const ey = y2 - (dy / dist) * padEnd;

  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  const curveShift = Math.abs(dx) < 40 ? 22 : 0;
  const cx = mx + curveShift;
  const cy = my - (Math.abs(dy) < 40 ? 24 : 0);

  return {
    path: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    labelX: (sx + 2 * cx + ex) / 4,
    labelY: (sy + 2 * cy + ey) / 4
  };
}

export function ConceptMapGraph({
  dynamicNodes = [],
  dynamicEdges = [],
  nodeStates = {},
  selectedNodeId,
  onSelectNode
}) {
  const isDynamic = Array.isArray(dynamicNodes) && dynamicNodes.length > 0;
  const layout = isDynamic
    ? layoutDynamicGraph(dynamicNodes, dynamicEdges)
    : { nodes: WORKFLOW_NODES, edges: WORKFLOW_EDGES, canvasW: 940, canvasH: 570 };

  const nodeById = Object.fromEntries(layout.nodes.map((n) => [n.id, n]));

  return (
    <div className="concept-map-wrap">
      <div
        className="concept-map-canvas"
        style={{ width: `${layout.canvasW}px`, height: `${layout.canvasH}px` }}
      >
        <svg
          className="concept-map-svg"
          width={layout.canvasW}
          height={layout.canvasH}
          viewBox={`0 0 ${layout.canvasW} ${layout.canvasH}`}
          aria-hidden="true"
        >
          <defs>
            <marker id="cm-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="rgba(148, 163, 184, 0.7)" />
            </marker>
            <marker id="cm-arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#38bdf8" />
            </marker>
            <marker id="cm-arrow-done" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#34d399" />
            </marker>
          </defs>

          {layout.edges.map((edge) => {
            const fromNode = nodeById[edge.from];
            const toNode = nodeById[edge.to];
            if (!fromNode || !toNode) return null;

            const fromStatus = fromNode.status || nodeStates[edge.from]?.status || 'idle';
            const toStatus = toNode.status || nodeStates[edge.to]?.status || 'idle';
            const isActive = toStatus === 'running' || (fromStatus === 'running' && toStatus !== 'completed');
            const isDone = fromStatus === 'completed' && toStatus === 'completed';

            const { path, labelX, labelY } = getEdgeGeometry(fromNode, toNode);
            const marker = isActive
              ? 'url(#cm-arrow-active)'
              : isDone
              ? 'url(#cm-arrow-done)'
              : 'url(#cm-arrow)';

            return (
              <g key={edge.id}>
                <path
                  d={path}
                  fill="none"
                  className={`concept-map-edge ${
                    isActive
                      ? 'concept-map-edge--active'
                      : isDone
                      ? 'concept-map-edge--done'
                      : ''
                  }`}
                  markerEnd={marker}
                />
                {edge.label && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-48}
                      y={-10}
                      width={96}
                      height={20}
                      rx={10}
                      className="concept-map-edge-pill"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="concept-map-edge-label"
                    >
                      {String(edge.label).slice(0, 16)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {layout.nodes.map((node) => {
          const st = isDynamic
            ? { status: node.status || 'idle', output: node.output || '' }
            : nodeStates[node.id] || { status: 'idle', output: '' };
          const isSelected = selectedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode?.(node.id)}
              className={`concept-map-node concept-map-node--${node.kind || 'specialist'} concept-map-node--${st.status} ${
                isSelected ? 'concept-map-node--selected' : ''
              }`}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${NODE_W}px`,
                minHeight: `${NODE_H}px`
              }}
            >
              <div className="concept-map-node__head">
                <span className="concept-map-node__title">{node.title}</span>
                <span className={`concept-map-node__dot concept-map-node__dot--${st.status}`} />
              </div>
              <div className="concept-map-node__role">{node.role}</div>
              {st.output ? (
                <div className="concept-map-node__preview">{st.output}</div>
              ) : (
                <div className="concept-map-node__preview concept-map-node__preview--muted">
                  {node.summary}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
