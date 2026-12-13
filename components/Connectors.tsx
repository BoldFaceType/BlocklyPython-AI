import React, { useState, useEffect } from 'react';
import { WorkspaceBlock } from '../types';
import { BLOCKS } from '../constants';

interface ConnectorsProps {
  blocks: WorkspaceBlock[];
}

interface DataLink { d: string; label: string; lx: number; ly: number; anchor: 'start' | 'end'; }

// Which input on a block defines a name (variable = x, for i in ..., def f(...))
const DEFINES: Record<string, string> = { variable: 'name', for_loop: 'var', function_def: 'name' };

const children = (b: WorkspaceBlock): WorkspaceBlock[] => [
  ...(Object.values(b.inputBlocks).filter(Boolean) as WorkspaceBlock[]),
  ...Object.values(b.children).flat(),
];

// Names defined anywhere inside a top-level block (values the user typed, not placeholders)
const collectDefs = (b: WorkspaceBlock, out: Set<string>) => {
  const key = DEFINES[b.type];
  const name = key && b.inputValues[key]?.trim();
  if (name && /^[A-Za-z_]\w*$/.test(name)) out.add(name);
  children(b).forEach(c => collectDefs(c, out));
  return out;
};

// Text a block reads from (every input except the one that defines a name)
const collectReads = (b: WorkspaceBlock, out: string[]) => {
  Object.entries(b.inputValues).forEach(([k, v]) => { if (k !== DEFINES[b.type] && v) out.push(v); });
  children(b).forEach(c => collectReads(c, out));
  return out;
};

const GRID = 20;
const snap = (v: number) => Math.round(v / GRID) * GRID;

// Right-angle route through the given points, with a soft rounded curve at each turn
const roundedPath = (pts: [number, number][], r = 12) => {
  const p = pts.filter((pt, i) => i === 0 || pt[0] !== pts[i - 1][0] || pt[1] !== pts[i - 1][1]);
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i - 1], [cx, cy] = p[i], [nx, ny] = p[i + 1];
    const inLen = Math.hypot(cx - px, cy - py), outLen = Math.hypot(nx - cx, ny - cy);
    const rr = Math.min(r, inLen / 2, outLen / 2);
    const ax = cx - ((cx - px) / inLen) * rr, ay = cy - ((cy - py) / inLen) * rr;
    const bx = cx + ((nx - cx) / outLen) * rr, by = cy + ((ny - cy) / outLen) * rr;
    d += ` L ${ax} ${ay} Q ${cx} ${cy}, ${bx} ${by}`;
  }
  const last = p[p.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
};

// Control flow: down from the bottom edge, across on a grid row, down into the top edge.
// When the next block is not clearly below, detour through the gap beside the blocks
// so the line doesn't run underneath them.
const controlPath = (
  sx: number, sy: number, ex: number, ey: number,
  src: { left: number; right: number }, dst: { left: number; right: number },
) => {
  if (ey - sy >= GRID * 2) {
    const midY = snap((sy + ey) / 2);
    return roundedPath([[sx, sy], [sx, midY], [ex, midY], [ex, ey]]);
  }
  const gx = dst.left >= src.right ? snap((src.right + dst.left) / 2)
    : dst.right <= src.left ? snap((dst.right + src.left) / 2)
    : snap(Math.max(src.right, dst.right) + GRID * 2);
  const below = snap(sy + GRID), above = snap(ey - GRID);
  return roundedPath([[sx, sy], [sx, below], [gx, below], [gx, above], [ex, above], [ex, ey]]);
};

// Data flow: out of a side edge, along a grid column, into the other block's side edge
const dataPath = (sx: number, sy: number, ex: number, ey: number) => {
  const midX = snap((sx + ex) / 2);
  return roundedPath([[sx, sy], [midX, sy], [midX, ey], [ex, ey]]);
};

export const Connectors: React.FC<ConnectorsProps> = ({ blocks }) => {
  const [paths, setPaths] = useState<string[]>([]);
  const [dataLinks, setDataLinks] = useState<DataLink[]>([]);

  // This effect needs to depend on the positions of the blocks
  const blockPositions = JSON.stringify(blocks.map(b => ({id: b.id, x: b.x, y: b.y})));

  useEffect(() => {
    // Only connect top-level flow blocks
    const flowBlocks = blocks
      .filter(b => BLOCKS[b.type]?.flow && b.x !== undefined && b.y !== undefined)
      .sort((a,b) => (a.y || 0) - (b.y || 0)); // Sort top-to-bottom, same as code order in App.tsx

    const newPaths: string[] = [];

    // Control flow: simple linear connection based on sorted order
    for (let i = 0; i < flowBlocks.length - 1; i++) {
        const currentBlock = flowBlocks[i];
        const nextBlock = flowBlocks[i+1];

        const currentElem = document.getElementById(currentBlock.id);
        const nextElem = document.getElementById(nextBlock.id);

        if (currentElem && nextElem) {
            const startX = (currentBlock.x || 0) + currentElem.offsetWidth / 2;
            const startY = (currentBlock.y || 0) + currentElem.offsetHeight;
            const endX = (nextBlock.x || 0) + nextElem.offsetWidth / 2;
            const endY = (nextBlock.y || 0);

            const cx0 = currentBlock.x || 0, nx0 = nextBlock.x || 0;
            newPaths.push(controlPath(startX, startY, endX, endY,
              { left: cx0, right: cx0 + currentElem.offsetWidth },
              { left: nx0, right: nx0 + nextElem.offsetWidth }));
        }
    }

    // Data flow: from the block that defines a name to each other block that reads it
    const top = blocks.filter(b => b.x !== undefined && b.y !== undefined);
    const newLinks: DataLink[] = [];
    top.forEach(src => {
      const srcEl = document.getElementById(src.id);
      if (!srcEl) return;
      collectDefs(src, new Set()).forEach(name => {
        const word = new RegExp(`\\b${name}\\b`);
        top.forEach(dst => {
          if (dst.id === src.id) return;
          const dstEl = document.getElementById(dst.id);
          if (!dstEl || !collectReads(dst, []).some(t => word.test(t))) return;
          const rightward = (dst.x || 0) >= (src.x || 0);
          const sx = (src.x || 0) + (rightward ? srcEl.offsetWidth : 0);
          const ex = (dst.x || 0) + (rightward ? 0 : dstEl.offsetWidth);
          const sy = (src.y || 0) + 20, ey = (dst.y || 0) + 20; // title row, clear of control arrows
          const sy2 = snap(sy), ey2 = snap(ey);
          newLinks.push({
            d: dataPath(sx, sy2, ex, ey2),
            label: name, lx: snap((sx + ex) / 2) + (rightward ? 4 : -4), ly: (sy2 + ey2) / 2, anchor: rightward ? 'start' : 'end',
          });
        });
      });
    });

    setPaths(newPaths);
    setDataLinks(newLinks);
  }, [blocks, blockPositions]); // Rerun when block list, their values or positions change

  if (paths.length === 0 && dataLinks.length === 0) {
    return null;
  }

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <style>{`
        .data-flow { stroke-dasharray: 6 6; animation: data-flow-dash 0.8s linear infinite; }
        @keyframes data-flow-dash { to { stroke-dashoffset: -12; } }
        @media (prefers-reduced-motion: reduce) { .data-flow { animation: none; } }
      `}</style>
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0 0, 8 3.5, 0 7" fill="var(--hint-color)" />
        </marker>
        <marker id="data-arrowhead" markerWidth="10" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0 0, 8 3.5, 0 7" fill="var(--data-flow-color)" />
        </marker>
      </defs>
      <g>
        {paths.map((path, index) => (
          <path
            key={index}
            d={path}
            stroke="var(--hint-color)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />
        ))}
      </g>
      <g>
        {dataLinks.map((l, index) => (
          <g key={index}>
            <path className="data-flow" d={l.d} stroke="var(--data-flow-color)" strokeWidth="2" fill="none" markerEnd="url(#data-arrowhead)" />
            <text x={l.lx} y={l.ly} textAnchor={l.anchor} fontSize="11" fontFamily="Roboto Mono, monospace" fill="var(--data-flow-color)">{l.label}</text>
          </g>
        ))}
      </g>
    </svg>
  );
};

// Small key so learners know which line is which
export const FlowLegend: React.FC = () => (
  <div className="absolute bottom-4 left-4 z-20 flex items-center gap-4 px-3 py-2 text-xs rounded-lg shadow-lg bg-[var(--toolbox-bg)] text-[var(--text-color)] border border-[var(--border-color)] pointer-events-none">
    <span className="flex items-center gap-2">
      <svg width="28" height="8"><line x1="0" y1="4" x2="28" y2="4" stroke="var(--hint-color)" strokeWidth="2.5" /></svg>
      Control flow (run order)
    </span>
    <span className="flex items-center gap-2">
      <svg width="28" height="8"><line className="data-flow" x1="0" y1="4" x2="28" y2="4" stroke="var(--data-flow-color)" strokeWidth="2" strokeDasharray="6 6" /></svg>
      Data flow (variable used)
    </span>
  </div>
);
