import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('move, scale and delete tools appear before the module tools with a separator', () => {
  const html = read('index.html');
  const railStart = html.indexOf('<nav class="rail"');
  const railEnd = html.indexOf('</nav>', railStart);
  const rail = html.slice(railStart, railEnd);
  const editTools = rail.indexOf('class="rail-edit-tools"');
  const separator = rail.indexOf('class="rail-tool-separator"');
  const characters = rail.indexOf('data-module="Personajes"');
  assert.ok(editTools >= 0 && separator > editTools && characters > separator);
  assert.match(rail, /data-workspace-tool="select"/);
  assert.match(rail, /data-workspace-tool="scale"/);
  assert.match(rail, /data-workspace-tool="delete"/);
});

test('workspace core binds edit modes to the main rail and does not create a floating toolbar', () => {
  const core = read('src/workspace/workspace-core.js');
  assert.match(core, /querySelector\('\.rail-edit-tools'\)/);
  assert.doesNotMatch(core, /appendChild\(workspaceToolbar\)/);
});


test('workspace edit tools use the same purple active treatment as selected rail items', () => {
  const styles = read('src/workspace/styles/07-final-overrides.css');
  assert.match(styles, /\.rail-edit-tools \.workspace-tool\.active\{background:#493765;color:#f3eaff;box-shadow:inset 0 0 0 1px #72549a\}/);
  assert.doesNotMatch(styles, /\.rail-edit-tools \.workspace-tool\.active\{background:#e7dfd0/);
});
