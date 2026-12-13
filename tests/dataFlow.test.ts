import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeDataEdges } from '../utils/dataFlow.ts';

let n = 0;
const blk = (type: string, inputValues: Record<string, string>, y?: number, children: Record<string, any[]> = {}) =>
  ({ id: `${type}_${n++}`, type, x: 0, y, inputValues, inputBlocks: {}, children, validationErrors: {} });
const edges = (bs: any[]) => computeDataEdges(bs).map(e => `${bs.find(b => b.id === e.srcId).inputValues.name ?? e.srcId}->${e.name}`);

test('links a definition to a later reader', () => {
  const x = blk('variable', { name: 'x', value: '1' }, 0);
  const p = blk('print', { value: 'x + 1' }, 100);
  assert.deepEqual(computeDataEdges([x, p]), [{ srcId: x.id, dstId: p.id, name: 'x' }]);
});

test('ignores names inside quoted strings', () => {
  assert.deepEqual(computeDataEdges([blk('variable', { name: 'x', value: '1' }, 0), blk('print', { value: '"x"' }, 100)]), []);
});

test('ignores string and comment blocks', () => {
  const x = blk('variable', { name: 'x', value: '1' }, 0);
  const p = blk('print', {}, 100);
  p.inputBlocks = { value: blk('string', { value: 'x' }) } as any;
  assert.deepEqual(computeDataEdges([x, p, blk('comment', { text: 'x' }, 200)]), []);
});

test('does not link backwards (use before definition)', () => {
  assert.deepEqual(computeDataEdges([blk('print', { value: 'x' }, 0), blk('variable', { name: 'x', value: '1' }, 100)]), []);
});

test('reassignment: reader links to the nearest earlier definition only', () => {
  const a = blk('variable', { name: 'x', value: '1' }, 0);
  const b = blk('variable', { name: 'x', value: '2' }, 100);
  const p = blk('print', { value: 'x' }, 200);
  assert.deepEqual(computeDataEdges([a, b, p]), [{ srcId: b.id, dstId: p.id, name: 'x' }]);
});

test('x = x + 1 reads the previous x', () => {
  const a = blk('variable', { name: 'x', value: '1' }, 0);
  const b = blk('variable', { name: 'x', value: 'x + 1' }, 100);
  assert.deepEqual(computeDataEdges([a, b]), [{ srcId: a.id, dstId: b.id, name: 'x' }]);
});

test('loop variables and function params are local', () => {
  const i = blk('variable', { name: 'i', value: '0' }, 0);
  const n0 = blk('variable', { name: 'n', value: '0' }, 50);
  const loop = blk('for_loop', { var: 'i', iterable: 'range(5)' }, 100, { body: [blk('print', { value: 'i' })] });
  const fn = blk('function_def', { name: 'double', params: 'n' }, 200, { body: [blk('return_stmt', { value: 'n * 2' })] });
  assert.deepEqual(edges([i, n0, loop, fn]), []);
});

test('f-string only reads names inside braces', () => {
  const name = blk('variable', { name: 'name', value: '"Ada"' }, 0);
  const x = blk('variable', { name: 'x', value: '1' }, 50);
  const p = blk('print', {}, 100);
  p.inputBlocks = { value: blk('f_string', { content: 'x is {name}' }) } as any;
  assert.deepEqual(computeDataEdges([name, x, p]).map(e => e.name), ['name']);
});

test('typed text hidden by a nested block is not read', () => {
  const x = blk('variable', { name: 'x', value: '1' }, 0);
  const p = blk('print', { value: 'x' }, 100);
  p.inputBlocks = { value: blk('number', { value: '42' }) } as any;
  assert.deepEqual(computeDataEdges([x, p]), []);
});
