import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterStorageHTML } from '../characters-html/js/storage.js';

function fakeCharacterIndexedDB() {
  let opens = 0;
  const names = new Set();
  let currentTransaction = null;
  const store = {
    indexNames: { contains: () => true },
    createIndex() {},
    openCursor() { const request = {}; setImmediate(() => { request.result = null; request.onsuccess?.(); }); return request; },
    getAll() {
      const request = {};
      setImmediate(() => {
        request.result = [];
        request.onsuccess?.();
        currentTransaction?.oncomplete?.();
      });
      return request;
    }
  };
  const db = {
    objectStoreNames: { contains: name => names.has(name) },
    createObjectStore(name) { names.add(name); return store; },
    transaction() {
      const tx = { objectStore: () => store };
      currentTransaction = tx;
      return tx;
    },
    close() {}
  };
  return {
    get opens() { return opens; },
    open() {
      opens += 1;
      const request = {};
      const tx = { objectStore: () => store };
      request.transaction = tx;
      setImmediate(() => {
        request.result = db;
        request.onupgradeneeded?.();
        request.onsuccess?.();
      });
      return request;
    }
  };
}

test('the first character library read awaits the newly opened database', async () => {
  const previous = globalThis.indexedDB;
  const indexedDB = fakeCharacterIndexedDB();
  globalThis.indexedDB = indexedDB;
  try {
    const rows = await CharacterStorageHTML.list();
    assert.deepEqual(rows, []);
    assert.equal(indexedDB.opens, 1);
  } finally {
    if (previous === undefined) delete globalThis.indexedDB;
    else globalThis.indexedDB = previous;
  }
});
