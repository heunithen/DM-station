import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const panels = await readFile(new URL('../src/workspace/workspace-panels.js', import.meta.url), 'utf8');
const start = panels.indexOf('async function deleteMusicFolders(');
const end = panels.indexOf('function musicList()', start);
assert.ok(start >= 0 && end > start, 'No se encontró deleteMusicFolders completo.');
const cleanupSource = panels.slice(start, end);

function makeCleanupHarness(outcome = 'complete') {
  const deleted = [];
  const transactions = [];
  const database = {
    transaction(storeName, mode) {
      assert.equal(storeName, 'tracks');
      assert.equal(mode, 'readwrite');
      const tx = {
        error: new Error('Fallo simulado de IndexedDB.'),
        objectStore() {
          return { delete(id) { deleted.push(id); } };
        }
      };
      transactions.push(tx);
      setImmediate(() => {
        if (outcome === 'complete') tx.oncomplete?.();
        if (outcome === 'error') tx.onerror?.();
        if (outcome === 'abort') tx.onabort?.();
      });
      return tx;
    }
  };
  const sandbox = { musicDB: async () => database };
  runInNewContext(
    'let dmMusicCurrentId = null; let dmMusicUrl = null; let dmMusicPlaylist = null; ' +
    'let dmMusicPlaylistScope = null; let dmMusicSceneId = null; let activeAudioFolder = null; ' +
    'const $ = () => null; ' + cleanupSource + '; globalThis.deleteMusicFolders = deleteMusicFolders;',
    sandbox
  );
  return { sandbox, deleted, transactions };
}

const folder = {
  id: 'folder-a',
  musicTracks: [{ id: 'track-1' }, { id: 'track-2' }]
};

test('campaign music cleanup deletes track blobs and folder handle in one transaction', async () => {
  const harness = makeCleanupHarness('complete');
  assert.equal(await harness.sandbox.deleteMusicFolders([folder]), true);
  assert.deepEqual(harness.deleted, ['track-1', 'track-2', '__music_folder__folder-a']);
  assert.equal(harness.transactions.length, 1);
});

test('campaign music cleanup propagates transaction errors and aborts', async () => {
  for (const outcome of ['error', 'abort']) {
    const harness = makeCleanupHarness(outcome);
    await assert.rejects(harness.sandbox.deleteMusicFolders([folder]), /Fallo simulado de IndexedDB/);
  }
});
