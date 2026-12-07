import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const assets = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
const start = assets.indexOf('function openDB()');
const end = assets.indexOf('\\n  function makeId()', start);
assert.ok(start >= 0 && end > start, 'No se encontró openDB completo.');
const openDBSource = assets.slice(start, end);

test('a blocked scene asset database open can be retried and closes late connections', async () => {
  const requests = [];
  const sandbox = {
    DB_NAME: 'dmstation-scene-assets-v1',
    STORE: 'assets',
    indexedDB: {
      open(name, version) {
        assert.equal(name, 'dmstation-scene-assets-v1');
        assert.equal(version, 1);
        const request = {};
        requests.push(request);
        return request;
      }
    }
  };
  runInNewContext(
    'let dbPromise; ' + openDBSource + '; globalThis.openDB = openDB;',
    sandbox
  );

  const firstAttempt = sandbox.openDB();
  assert.equal(requests.length, 1);
  requests[0].onblocked();
  await assert.rejects(firstAttempt, /bloqueado por otra pestaña/);

  const lateDatabase = { closed: false, close() { this.closed = true; } };
  requests[0].result = lateDatabase;
  requests[0].onsuccess();
  assert.equal(lateDatabase.closed, true, 'La conexión tardía debe cerrarse después del bloqueo.');

  const secondAttempt = sandbox.openDB();
  assert.equal(requests.length, 2, 'El bloqueo no debe envenenar la promesa de apertura.');
  const database = { closed: false, close() { this.closed = true; } };
  requests[1].result = database;
  requests[1].onsuccess();
  assert.equal(await secondAttempt, database);
  assert.equal(await sandbox.openDB(), database);
  assert.equal(requests.length, 2);
});
