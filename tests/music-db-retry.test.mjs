import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const panels = await readFile(new URL('../src/workspace/workspace-panels.js', import.meta.url), 'utf8');
const start = panels.indexOf('function musicDB()');
const end = panels.indexOf('\nasync function musicPut', start);
assert.ok(start >= 0 && end > start, 'No se encontró la función musicDB completa.');
const musicDBSource = panels.slice(start, end);

test('a blocked music IndexedDB request rejects and allows a clean retry', async () => {
  const requests = [];
  const sandbox = {
    DM_MUSIC_DB: 'dmstation-music-library-v1',
    indexedDB: {
      open(name, version) {
        assert.equal(name, 'dmstation-music-library-v1');
        assert.equal(version, 1);
        const request = {};
        requests.push(request);
        return request;
      }
    }
  };
  runInNewContext(
    'let dmMusicDb = null; let dmMusicDbPromise = null; ' + musicDBSource + '; globalThis.musicDB = musicDB;',
    sandbox
  );

  const firstAttempt = sandbox.musicDB();
  assert.equal(requests.length, 1);
  requests[0].onblocked();
  await assert.rejects(firstAttempt, /bloqueada por otra pestaña/);
  const lateDatabase = { closed: false, close() { this.closed = true; } };
  requests[0].result = lateDatabase;
  requests[0].onsuccess();
  assert.equal(lateDatabase.closed, true, 'Una conexión tardía debe cerrarse después de rechazar la solicitud bloqueada.');

  const secondAttempt = sandbox.musicDB();
  assert.equal(requests.length, 2, 'La promesa bloqueada no debe impedir un nuevo intento.');
  const database = { close() { this.closed = true; } };
  requests[1].result = database;
  requests[1].onsuccess();
  assert.equal(await secondAttempt, database);
  assert.equal(await sandbox.musicDB(), database, 'Una conexión abierta debe reutilizarse.');
  database.onversionchange();
  assert.equal(database.closed, true, 'El cambio de versión debe cerrar la conexión anterior.');
  const thirdAttempt = sandbox.musicDB();
  assert.equal(requests.length, 3, 'El cambio de versión debe permitir abrir una conexión nueva.');
  const nextDatabase = { close() {} };
  requests[2].result = nextDatabase;
  requests[2].onsuccess();
  assert.equal(await thirdAttempt, nextDatabase);
});
