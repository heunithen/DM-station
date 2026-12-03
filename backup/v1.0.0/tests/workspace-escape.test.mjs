import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');

test('Escape does not get trapped by an invisible context menu', () => {
  assert.match(source, /if\(contextMenu&&contextMenu\.getClientRects\(\)\.length\)/);
  assert.equal((source.match(/if\(contextMenu&&contextMenu\.getClientRects\(\)\.length\)/g) || []).length, 1);
});

test('workspace has one global Escape handler for tools and selection', () => {
  assert.equal((source.match(/(?:window|document)\.addEventListener\('keydown',e=>\{/g) || []).filter(x => x.includes('Escape')).length, 0);
  assert.match(source, /window\.addEventListener\('keydown',e=>\{/);
  assert.match(source, /if\(module&&!module\.classList\.contains\('hidden'\)\)/);
  assert.match(source, /selectedObjects\.clear\(\);selectedItem=null;/);
});
