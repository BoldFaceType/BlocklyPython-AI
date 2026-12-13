import React, { useEffect, useState } from 'react';
import { parseToAst, AstNode, AstResult } from '../services/pyodideService';

interface CodeViewProps {
  code: string;
}

const isNode = (v: unknown): v is AstNode => !!v && typeof v === 'object' && !Array.isArray(v) && '_type' in (v as object);
// Nodes with no fields (Load, Store, Add, Gt...) print inline as a tag
const isMarker = (v: AstNode) => Object.keys(v).every(k => k.startsWith('_'));
// Skip empty fields (decorator_list: [], returns: None) to keep the tree readable
const isEmpty = (v: unknown) => v === null || (Array.isArray(v) && v.length === 0);

const CTX_COLORS: Record<string, string> = { Store: 'text-amber-300', Load: 'text-emerald-300', Del: 'text-rose-300' };

const Value: React.FC<{ value: unknown; depth: number }> = ({ value, depth }) => {
  if (isNode(value)) return isMarker(value)
    ? <span className={CTX_COLORS[value._type] || 'text-violet-300'}>{value._type}</span>
    : <Tree node={value} depth={depth} />;
  if (Array.isArray(value)) return (
    <div className="pl-4 border-l border-white/10">
      {value.map((v, i) => <div key={i}><Value value={v} depth={depth + 1} /></div>)}
    </div>
  );
  return <span className="text-orange-300">{JSON.stringify(value)}</span>;
};

const Tree: React.FC<{ node: AstNode; depth: number }> = ({ node, depth }) => {
  const [open, setOpen] = useState(depth < 6);
  const fields = Object.entries(node).filter(([k, v]) => !k.startsWith('_') && !isEmpty(v));
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} className="inline-flex items-baseline gap-2 hover:bg-white/5 rounded px-1 -mx-1 text-left">
        <span className="w-3 opacity-60">{fields.length ? (open ? '▾' : '▸') : ''}</span>
        <span className="font-semibold text-sky-300">{node._type}</span>
        {node._line !== undefined && <span className="text-xs opacity-40">L{node._line}</span>}
      </button>
      {open && fields.length > 0 && (
        <div className="pl-5 border-l border-white/10 ml-1.5">
          {fields.map(([k, v]) => {
            const inline = !Array.isArray(v) && (!isNode(v) || isMarker(v));
            return (
              <div key={k} className={inline ? 'flex gap-2' : ''}>
                <span className="opacity-50">{k}:</span>
                <Value value={v} depth={depth + 1} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CodeView: React.FC<CodeViewProps> = ({ code }) => {
  const [tab, setTab] = useState<'python' | 'ast'>('python');
  const [ast, setAst] = useState<AstResult | null>(null);

  useEffect(() => {
    if (tab !== 'ast') return;
    let cancelled = false;
    setAst(null);
    parseToAst(code).then(r => { if (!cancelled) setAst(r); }).catch(e => { if (!cancelled) setAst({ error: { message: String(e?.message || e) } }); });
    return () => { cancelled = true; };
  }, [code, tab]);

  const handleCopy = () => {
    navigator.clipboard.writeText(tab === 'ast' && ast?.tree ? JSON.stringify(ast.tree, null, 2) : code);
  };

  const tabClass = (t: string) => `px-3 py-1 rounded-md text-sm transition-colors ${tab === t ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`;

  return (
    <div className="flex-1 bg-[var(--code-bg)] text-[var(--code-text)] p-4 overflow-y-auto relative font-mono">
      <div className="flex items-center gap-2 mb-4">
        <button className={tabClass('python')} onClick={() => setTab('python')}>Python</button>
        <button className={tabClass('ast')} onClick={() => setTab('ast')} title="Abstract syntax tree, parsed by Python's ast module">AST</button>
        <div className="flex-grow" />
        <button
            onClick={handleCopy}
            className="bg-white/10 px-3 py-1 rounded-md text-sm hover:bg-white/20 transition-colors"
            title={tab === 'ast' ? 'Copy the AST as JSON' : 'Copy the Python code'}
        >
            Copy
        </button>
      </div>
      {tab === 'python' ? (
        <pre className="whitespace-pre-wrap text-sm leading-relaxed">
          <code>{code}</code>
        </pre>
      ) : !ast ? (
        <p className="text-sm opacity-60 animate-pulse">Loading Python and parsing...</p>
      ) : ast.error ? (
        <div className="text-sm bg-red-500/10 border border-red-500/40 text-red-300 rounded-md p-3">
          <strong>SyntaxError</strong>{ast.error.line ? ` on line ${ast.error.line}${ast.error.col ? `, column ${ast.error.col}` : ''}` : ''}: {ast.error.message}
        </div>
      ) : ast.tree && (
        <div className="text-sm leading-relaxed">
          <p className="text-xs opacity-50 mb-3 font-sans">
            How Python sees your program. <span className="text-amber-300">Store</span> = a name is assigned, <span className="text-emerald-300">Load</span> = a name is read. Click a node to fold it.
          </p>
          <Tree node={ast.tree} depth={0} />
        </div>
      )}
    </div>
  );
};
