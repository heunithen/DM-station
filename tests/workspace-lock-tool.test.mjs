import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('token stat labels render outside their bubbles with one shared label class', () => {
  const core = read('src/workspace/workspace-core.js');
  const css = read('src/workspace/styles/10-scene-navigation.css');
  for (const label of ['PG','Temp.','CA']) assert.ok(core.includes('token-label-'+({PG:'hp','Temp.':'temp','CA':'ac'}[label])));
  assert.match(core, /token-stat-label/);
  assert.match(css, /\.token-stat-label/);
  assert.match(css, /font:800 8px\/1 system-ui/);
});

test('the lock toolbar toggles persisted item locking and allows unlocking locked objects', () => {
  const core = read('src/workspace/workspace-core.js');
  const html = read('index.html');
  assert.match(html, /data-workspace-tool="lock"/);
  assert.match(core, /if\(workspaceTool==='lock'\)/);
  assert.match(core, /currentItem\.locked=!currentItem\.locked/);
  assert.match(core, /if\(currentItem\?\.locked\)return/);
  assert.match(core, /scene-lock-feedback/);
  assert.match(core, /persist\(\)/);
  assert.match(core, /scene-lock-badge/);
});
