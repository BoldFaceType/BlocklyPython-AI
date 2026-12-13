// Parse Python source into a JSON AST with CPython's own `ast` module (via Pyodide).
// Kept free of browser imports so it can be tested under Node (see tests/astParser.test.ts).

export interface AstNode {
  _type: string;
  _line?: number;
  [field: string]: unknown;
}

export interface AstResult {
  tree?: AstNode;
  error?: { message: string; line?: number; col?: number };
}

export const AST_SCRIPT = `
import ast, json
def _conv(n):
    if isinstance(n, ast.AST):
        d = {'_type': type(n).__name__}
        if hasattr(n, 'lineno'):
            d['_line'] = n.lineno
        for f, v in ast.iter_fields(n):
            if f in ('type_comment', 'kind'):
                continue
            d[f] = _conv(v)
        return d
    if isinstance(n, list):
        return [_conv(x) for x in n]
    return n
try:
    _out = json.dumps({'tree': _conv(ast.parse(__ast_src))}, default=repr)
except SyntaxError as e:
    _out = json.dumps({'error': {'message': e.msg, 'line': e.lineno, 'col': e.offset}})
_out
`;

// Runs in a fresh, throwaway namespace so the learner's globals (from Run) are never touched.
// The source is passed as a value, never spliced into Python code.
export const parseWithPyodide = (py: any, code: string): AstResult => {
  const ns = py.toPy({}); // built by Pyodide, not looked up in (possibly shadowed) learner globals
  try {
    ns.set('__ast_src', code);
    return JSON.parse(py.runPython(AST_SCRIPT, { globals: ns }));
  } catch (err: any) {
    return { error: { message: err.message } };
  } finally {
    ns.destroy();
  }
};
