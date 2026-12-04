import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterStorageHTML } from '../characters-html/js/storage.js';
import { readFile } from 'node:fs/promises';

function makeIndexedDB(rows) {
  let indexReads = 0, allReads = 0, currentTransaction = null;
  const requestFor = result => {
    const request = {};
    setImmediate(() => {
      request.result = result;
      request.onsuccess?.();
      currentTransaction?.oncomplete?.();
    });
    return request;
  };
  const store = {
    indexNames: { contains: name => name === 'campaignKey' },
    index(name) {
      assert.equal(name, 'campaignKey');
      return { getAll(key) {
        indexReads += 1;
        return requestFor(rows.filter(row => row.campaignKey === key));
      }};
    },
    getAll() {
      allReads += 1;
      return requestFor(rows);
    }
  };
  const db = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const tx = { objectStore: () => store };
      currentTransaction = tx;
      return tx;
    },
    close() {}
  };
  return {
    get counts() { return { indexReads, allReads }; },
    open() {
      const request = {};
      setImmediate(() => { request.result = db; request.onsuccess?.(); });
      return request;
    }
  };
}

test('campaign-specific library reads use the campaignId index', async () => {
  const previous = globalThis.indexedDB;
  const indexedDB = makeIndexedDB([
    { id: 'a', campaignId: 'campaign-A', campaignKey: 'campaign-A' },
    { id: 'b', campaignId: 'campaign-B', campaignKey: 'campaign-B' },
    { id: 'c', campaignId: null, campaignKey: '__dmstation_unassigned__' }
  ]);
  globalThis.indexedDB = indexedDB;
  try {
    const rows = await CharacterStorageHTML.list({ campaignId: 'campaign-A', includeUnassigned: true });
    assert.deepEqual(rows.map(row => row.id), ['a','c']);
    assert.deepEqual(indexedDB.counts, { indexReads: 2, allReads: 0 });
  } finally {
    if (previous === undefined) delete globalThis.indexedDB;
    else globalThis.indexedDB = previous;
  }
});

test('database upgrade indexes legacy unassigned characters explicitly', async () => {
  const source = await readFile(new URL('../characters-html/js/storage.js', import.meta.url), 'utf8');
  assert.ok(source.includes('const DB_VERSION = 3'));
  assert.ok(source.includes("const UNASSIGNED_CAMPAIGN_KEY = '__dmstation_unassigned__'"));
  assert.ok(source.includes("store.createIndex('campaignKey', 'campaignKey')"));
  assert.ok(source.includes('const migration = store.openCursor()'));
  assert.ok(source.includes('record.campaignId = null'));
  assert.ok(source.includes('record.campaignKey = UNASSIGNED_CAMPAIGN_KEY'));
});
