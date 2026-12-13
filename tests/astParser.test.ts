import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { loadPyodide } from 'pyodide';
import { parseWithPyodide } from '../services/astParser.ts';

let py: any;
before(async () => { py = await loadPyodide(); });

test('parses code into a Module tree', () => {
  const r = parseWithPyodide(py, 'score = 100\nprint(score)');
  assert.equal(r.tree?._type, 'Module');
  assert.equal((r.tree as any).body[0]._type, 'Assign');
  assert.equal((r.tree as any).body[0].targets[0].ctx._type, 'Store');
});

test('reports syntax errors with line and column', () => {
  const r = parseWithPyodide(py, 'x = 100 +');
  assert.equal(r.tree, undefined);
  assert.equal(r.error?.line, 1);
  assert.ok(r.error?.col);
});

test('does not touch learner globals', () => {
  py.runPython('json = 7\nast = "mine"\n_out = "keep"');
  const before = py.runPython('sorted(k for k in globals() if not k.startswith("__"))').toJs();
  parseWithPyodide(py, 'x = 1');
  assert.equal(py.runPython('json'), 7);
  assert.equal(py.runPython('ast'), 'mine');
  assert.equal(py.runPython('_out'), 'keep');
  assert.equal(py.runPython('"_conv" in globals() or "__ast_src" in globals()'), false);
  assert.deepEqual(py.runPython('sorted(k for k in globals() if not k.startswith("__"))').toJs(), before);
});

test('source is data, not code', () => {
  py.runPython('pwned = False');
  parseWithPyodide(py, '"""\n__import__("sys"); pwned = True\n"""');
  assert.equal(py.runPython('pwned'), false);
});

test('still works when the learner shadows builtins like dict and list', () => {
  py.runPython('dict = 42\nlist = 43\nisinstance = 44');
  const r = parseWithPyodide(py, 'x = [1]');
  assert.equal(r.tree?._type, 'Module');
  assert.equal(py.runPython('dict'), 42);
  py.runPython('del dict, list, isinstance');
});
