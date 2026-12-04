import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterStorageHTML } from '../characters-html/js/storage.js';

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
    indexNames: { contains: name => name === 'campaignId' },
    index(name) {
      assert.equal(name, 'campaignId');
      return { getAll(key) {
        indexReads += 1;
        return requestFor(rows.filter(row => row.campaignId === key));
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
    { id: 'a', campaignId: 'campaign-A' },
    { id: 'b', campaignId: 'campaign-B' },
    { id: 'c', campaignId: null }
  ]);
  globalThis.indexedDB = indexedDB;
  try {
    const rows = await CharacterStorageHTML.list({ campaignId: 'campaign-A' });
    assert.deepEqual(rows.map(row => row.id), ['a']);
    assert.deepEqual(indexedDB.counts, { indexReads: 1, allReads: 0 });
  } finally {
    if (previous === undefined) delete globalThis.indexedDB;
    else globalThis.indexedDB = previous;
  }
});
