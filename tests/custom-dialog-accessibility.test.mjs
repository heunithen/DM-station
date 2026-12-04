import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
const scene = await readFile(new URL('../src/workspace/workspace-scene.js', import.meta.url), 'utf8');

test('campaign creation dialog has a name, modal semantics, Escape, focus trap and restoration', () => {
  const start = core.indexOf('function showCreateCampaignDialog()');
  const end = core.indexOf('\nfunction ', start + 10);
  const dialog = core.slice(start, end);
  assert.match(dialog, /role="dialog" aria-modal="true" aria-labelledby="createCampaignTitle"/);
  assert.match(dialog, /id="createCampaignTitle"/);
  assert.match(dialog, /event\.key==='Escape'/);
  assert.match(dialog, /event\.key==='Tab'/);
  assert.match(dialog, /previousFocus\?\.focus\?\.\(\)/);
});

test('map editor exposes modal semantics and consistent keyboard handling', () => {
  const start = scene.indexOf('function openMapEditor(');
  const end = scene.indexOf('\nfunction ', start + 10);
  const dialog = scene.slice(start, end);
  assert.match(dialog, /role="dialog" aria-modal="true" aria-labelledby="mapEditorTitle"/);
  assert.match(dialog, /id="mapEditorTitle"/);
  assert.match(dialog, /event\.key==='Escape'/);
  assert.match(dialog, /event\.key==='Tab'/);
  assert.match(dialog, /previousFocus\?\.focus\?\.\(\)/);
});
