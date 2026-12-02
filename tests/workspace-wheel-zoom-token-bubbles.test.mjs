import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('workspace restores wheel zoom without intercepting editable controls', async () => {
  const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
  assert.match(source, /\$\('#stage'\)\.addEventListener\('wheel'/);
  assert.match(source, /e\.preventDefault\(\)/);
  assert.match(source, /e\.target\.closest\('input,textarea,select,button/);
  assert.match(source, /zoomAt\(current\*factor,e\.clientX,e\.clientY\)/);
  assert.match(source, /\{passive:false\}/);
});

test('token stat bubbles keep compact inputs despite global input sizing', async () => {
  const source = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  assert.match(source, /\.token-bubble input\{[\s\S]*?min-height:14px!important/);
  assert.match(source, /\.token-bubble\{[\s\S]*?min-height:16px/);
});