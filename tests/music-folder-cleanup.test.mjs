import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const panels = await readFile(new URL('../src/workspace/workspace-panels.js', import.meta.url), 'utf8');
const scene = await readFile(new URL('../src/workspace/workspace-scene.js', import.meta.url), 'utf8');
const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');

test('folder music cleanup removes track blobs and directory handles in one transaction', () => {
  const start = panels.indexOf('async function deleteMusicFolders(');
  const end = panels.indexOf('\nfunction musicList()', start);
  const cleanup = panels.slice(start, end);
  assert.match(cleanup, /musicTracks/);
  assert.match(cleanup, /__music_folder__/);
  assert.match(cleanup, /db\.transaction\('tracks','readwrite'\)/);
  assert.match(cleanup, /tx\.onerror/);
});

test('folder and campaign deletion invoke music cleanup', () => {
  assert.ok(scene.includes("await sceneCore.call('panels','deleteMusicFolders',[target])"));
  assert.ok(core.includes("await callWorkspaceModule('panels','deleteMusicFolders',item.workspace?.folders||[])"));
});
