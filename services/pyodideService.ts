import { parseWithPyodide, AstResult } from './astParser';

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

export type { AstNode, AstResult } from './astParser';

export const parseToAst = async (code: string): Promise<AstResult> => {
  const instance = await initPyodide();
  return parseWithPyodide(instance, code);
};
