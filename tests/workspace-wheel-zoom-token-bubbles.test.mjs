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
  const source = await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8');
  assert.match(source, /\.token-bubble input\s*\{[\s\S]*?min-height:\s*14px/);
  assert.match(source, /\.token-bubble\s*\{[\s\S]*?min-height:\s*16px/);
});

test('temporary HP and AC bubbles are circular, vertically centered, and overlap token edges symmetrically', async () => {
  const source = await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8');
  assert.match(source, /#sceneElements \.token \.token-temp-bubble,\s*#sceneElements \.token \.token-ac-bubble\s*\{[^}]*top:\s*10px;[^}]*width:\s*34px;[^}]*height:\s*34px;[^}]*min-height:\s*34px;[^}]*padding:\s*0;[^}]*border-radius:50%/);
  assert.match(source, /\.token-temp-bubble\s*\{\s*left:-30px/);
  assert.match(source, /\.token-ac-bubble\s*\{\s*right:-30px/);
  assert.match(source, /\.token-hp-bubble\s*\{[^}]*top:-20px;[^}]*left:50%;[^}]*transform:translateX\(-50%\);[^}]*background:#c62836/);
  assert.match(source, /\.token-name-input\s*\{[\s\S]*?top:\s*82px;[\s\S]*?left:\s*50%/);
});

test('token render has no red HP bar under the portrait', async () => {
  const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8');
  assert.doesNotMatch(core, /token-hp-track/);
  assert.doesNotMatch(styles, /token-hp-track/);
});
