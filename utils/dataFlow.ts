// Approximate data-flow edges between top-level blocks, for the dashed lines in Connectors.
// Heuristic, not full Python analysis: no scopes beyond a block's own loop var / params,
// no attribute access, no conditional definitions. Exact analysis is AST roadmap step 2.
import type { WorkspaceBlock } from '../types';

export interface DataEdge { srcId: string; dstId: string; name: string; }

// Which input on a block defines a name (variable = x, for i in ..., def f(...))
const DEFINES: Record<string, string> = { variable: 'name', for_loop: 'var', function_def: 'name' };
// Inputs that are literal text, never code
const LITERAL_BLOCKS = new Set(['string', 'comment']);

const IDENT = /^[A-Za-z_]\w*$/;
const children = (b: WorkspaceBlock): WorkspaceBlock[] => [
  ...(Object.values(b.inputBlocks || {}).filter(Boolean) as WorkspaceBlock[]),
  ...Object.values(b.children || {}).flat(),
];

const nameOf = (b: WorkspaceBlock) => {
  const key = DEFINES[b.type];
  const v = key && b.inputValues?.[key]?.trim();
  return v && IDENT.test(v) ? v : undefined;
};

/** Names a top-level block makes available to blocks after it. */
export const collectDefs = (b: WorkspaceBlock, out = new Set<string>()) => {
  const n = nameOf(b);
  if (n) out.add(n);
  children(b).forEach(c => collectDefs(c, out));
  return out;
};

/** Names that are local to the block (loop var, function params, nested assignments). */
const localDefs = (top: WorkspaceBlock) => {
  const out = new Set<string>();
  if (top.type === 'for_loop' && nameOf(top)) out.add(nameOf(top)!);
  if (top.type === 'function_def') {
    (top.inputValues?.params || '').split(',').map(s => s.trim()).filter(s => IDENT.test(s)).forEach(s => out.add(s));
  }
  children(top).forEach(c => collectDefs(c, out));
  return out;
};

const stripStrings = (s: string) => s.replace(/(["'])(?:\\.|(?!\1).)*\1/g, ' ');

/** Identifiers a block reads, ignoring quoted text, string/comment blocks and attribute names. */
export const collectReads = (b: WorkspaceBlock, out = new Set<string>()) => {
  if (!LITERAL_BLOCKS.has(b.type)) {
    Object.entries(b.inputValues || {}).forEach(([k, v]) => {
      if (!v || k === DEFINES[b.type] || (b.type === 'function_def' && k === 'params')) return;
      if (b.inputBlocks?.[k]) return; // a nested block replaces the typed text in generated code
      let text = v;
      if (b.type === 'f_string') text = (v.match(/\{[^}]*\}/g) || []).join(' '); // only {expr} parts are code
      for (const m of stripStrings(text).matchAll(/(\.?)\b([A-Za-z_]\w*)/g)) if (!m[1]) out.add(m[2]);
    });
  }
  children(b).forEach(c => collectReads(c, out));
  return out;
};

/**
 * One edge per (name, reader): from the nearest block *above* the reader (code order = y order,
 * as in App.tsx) that defines the name. Names local to the reader are skipped.
 */
export const computeDataEdges = (blocks: WorkspaceBlock[]): DataEdge[] => {
  const order = blocks.filter(b => b.x !== undefined && b.y !== undefined).sort((a, b) => (a.y || 0) - (b.y || 0));
  const defs = order.map(b => collectDefs(b));
  const edges: DataEdge[] = [];
  order.forEach((dst, j) => {
    const local = localDefs(dst);
    collectReads(dst).forEach(name => {
      if (local.has(name)) return;
      for (let i = j - 1; i >= 0; i--) {
        if (defs[i].has(name)) { edges.push({ srcId: order[i].id, dstId: dst.id, name }); break; }
      }
    });
  });
  return edges;
};
