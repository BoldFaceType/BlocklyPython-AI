
declare global {
  interface Window {
    loadPyodide: any;
  }
}

let pyodide: any = null;
let isInitializing = false;

export const initPyodide = async () => {
  if (pyodide) return pyodide;
  if (isInitializing) {
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100));
      if (pyodide) return pyodide;
    }
  }

  isInitializing = true;
  try {
    pyodide = await window.loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/",
    });
    console.log("Pyodide initialized successfully.");
    return pyodide;
  } catch (err) {
    console.error("Failed to initialize Pyodide:", err);
    throw err;
  } finally {
    isInitializing = false;
  }
};

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  error?: string;
}

export const runPythonCode = async (code: string): Promise<ExecutionResult> => {
  const instance = await initPyodide();
  
  let stdout = "";
  let stderr = "";

  // Set up stdout/stderr redirection
  instance.setStdout({
    batched: (text: string) => {
      stdout += text + "\n";
    }
  });
  instance.setStderr({
    batched: (text: string) => {
      stderr += text + "\n";
    }
  });

  try {
    await instance.runPythonAsync(code);
    return { stdout, stderr };
  } catch (err: any) {
    return { stdout, stderr, error: err.message };
  }
};

// ---------- AST (step 1: parse generated code with Python's own `ast` module) ----------

export interface AstNode {
  _type: string;
  _line?: number;
  [field: string]: unknown;
}

export interface AstResult {
  tree?: AstNode;
  error?: { message: string; line?: number; col?: number };
}

const AST_SCRIPT = `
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

export const parseToAst = async (code: string): Promise<AstResult> => {
  const instance = await initPyodide();
  try {
    instance.globals.set('__ast_src', code); // passed as a value, never spliced into Python source
    return JSON.parse(instance.runPython(AST_SCRIPT));
  } catch (err: any) {
    return { error: { message: err.message } };
  }
};
