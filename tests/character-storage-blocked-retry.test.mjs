import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const storage = await readFile(new URL('../characters-html/js/storage.js', import.meta.url), 'utf8');
const start = storage.indexOf('function openDatabase()');
const end = storage.indexOf('\\nfunction ', start + 10);
assert.ok(start >= 0 && end > start, 'No se encontró openDatabase completo.');
const openDatabaseSource = storage.slice(start, end);

test('a blocked character database open can retry and version changes release the connection', async () => {
  const requests = [];
  const sandbox = {
    DB_NAME: 'dm-station-characters-html-preview',
    DB_VERSION: 3,
    STORE: 'characters',
    UNASSIGNED_CAMPAIGN_KEY: '__dmstation_unassigned__',
    indexedDB: {
      open(name, version) {
        assert.equal(name, 'dm-station-characters-html-preview');
        assert.equal(version, 3);
        const request = {};
        requests.push(request);
        return request;
      }
    }
  };
  runInNewContext(
    'let characterDatabasePromise = null; ' + openDatabaseSource + '; globalThis.openDatabase = openDatabase;',
    sandbox
  );

  const firstAttempt = sandbox.openDatabase();
  requests[0].onblocked();
  await assert.rejects(firstAttempt, /bloqueada por otra pestaña/);
  const lateDatabase = { closed: false, close() { this.closed = true; } };
  requests[0].result = lateDatabase;
  requests[0].onsuccess();
  assert.equal(lateDatabase.closed, true);

  const secondAttempt = sandbox.openDatabase();
  assert.equal(requests.length, 2);
  const database = { closed: false, close() { this.closed = true; } };
  requests[1].result = database;
  requests[1].onsuccess();
  assert.equal(await secondAttempt, database);
  database.onversionchange();
  assert.equal(database.closed, true);

  const thirdAttempt = sandbox.openDatabase();
  assert.equal(requests.length, 3, 'El cambio de versión debe permitir una conexión nueva.');
  const nextDatabase = { close() {} };
  requests[2].result = nextDatabase;
  requests[2].onsuccess();
  assert.equal(await thirdAttempt, nextDatabase);
});
