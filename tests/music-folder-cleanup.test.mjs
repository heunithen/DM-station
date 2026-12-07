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

test('a failed manual track deletion does not remove the track from the visible list', () => {
  const start = panels.indexOf("box.querySelectorAll('[data-mremove]')");
  const end = panels.indexOf('function initMusicModule', start);
  const handler = panels.slice(start, end);
  const failure = handler.indexOf("catch(error)");
  const remove = handler.indexOf('a.splice', failure);
  assert.ok(failure >= 0 && remove > failure, 'La lista solo se debe modificar después de eliminar el blob.');
  assert.match(handler, /No se pudo quitar la canción de la biblioteca local\. No se eliminó de la lista\./);
  assert.match(handler, /catch\(error\)[\s\S]*?return\}a\.splice/);
});
