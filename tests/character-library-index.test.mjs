import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterStorageHTML } from '../characters-html/js/storage.js';

function makeIndexedDB(rows) {
  let indexReads = 0, allReads = 0;
  const store = {
    indexNames: { contains: name => name === 'campaignId' },
    index(name) {
      assert.equal(name, 'campaignId');
      return { getAll(key) {
        indexReads += 1;
        const request = {};
        setImmediate(() => {
          request.result = rows.filter(row => row.campaignId === key);
          request.onsuccess?.();
        });
        return request;
      }};
    },
    getAll() {
      allReads += 1;
      const request = {};
      setImmediate(() => { request.result = rows; request.onsuccess?.(); });
      return request;
    }
  };
  const db = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const tx = { objectStore: () => store };
      const complete = () => tx.oncomplete?.();
      const oldIndex = store.index.bind(store);
      store.index = name => {
        const index = oldIndex(name);
        const getAll = index.getAll.bind(index);
        index.getAll = key => {
          const request = getAll(key);
          const success = request.onsuccess;
          request.onsuccess = () => { success?.(); complete(); };
          return request;
        };
        return index;
      };
      const oldGetAll = store.getAll.bind(store);
      store.getAll = () => {
        const request = oldGetAll();
        const success = request.onsuccess;
        request.onsuccess = () => { success?.(); complete(); };
        return request;
      };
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
