import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/dice-log.js', import.meta.url), 'utf8');

test('dice history validates persisted records before rendering', () => {
  assert.match(source, /function hist\(\)[\s\S]*?Array\.isArray\(parsed\)/);
  assert.match(source, /x\.values\.every\(v=>v&&typeof v==='object'/);
  assert.match(source, /\.slice\(0,60\)/);
});

test('dice history renders persisted values as text nodes, never as HTML', () => {
  const log = source.slice(source.indexOf('function log(){'), source.indexOf('\nfunction build()', source.indexOf('function log(){')));
  assert.match(log, /box\.replaceChildren\(\)/);
  assert.match(log, /document\.createElement\('small'\)/);
  assert.match(log, /detail\.textContent=/);
  assert.doesNotMatch(log, /innerHTML/);
});
