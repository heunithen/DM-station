import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('scene attachment MIME metadata is escaped before HTML rendering', async () => {
  const source = await readFile(new URL('../src/workspace/workspace-panels.js', import.meta.url), 'utf8');
  assert.ok(source.includes("esc(f.type||'Archivo')"));
  assert.ok(!source.includes("'+(f.type||'Archivo')+'"));
});
