import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { Blob } from 'node:buffer';

function fakeIndexedDB() {
  const records = new Map();
  const storeNames = new Set();
  const db = {
    objectStoreNames: { contains: name => storeNames.has(name) },
    createObjectStore(name) { storeNames.add(name); records.set(name, new Map()); },
    transaction(name) {
      const store = records.get(name);
      const tx = { error: null, objectStore: () => ({
        put(value) {
          setImmediate(() => {
            store.set(value.id, value);
            tx.oncomplete?.();
          });
        },
        get(id) {
          const request = {};
          setImmediate(() => {
            request.result = store.get(id);
            request.onsuccess?.();
          });
          return request;
        }
      }) };
      return tx;
    }
  };
  return {
    records,
    open() {
      const request = {};
      setImmediate(() => {
        request.result = db;
        request.onupgradeneeded?.();
        request.onsuccess?.();
      });
      return request;
    }
  };
}

test('legacy Base64 attachments and scene images migrate to IndexedDB without Base64 in saved workspace', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  const indexedDB = fakeIndexedDB();
  const window = {};
  const context = {
    window, indexedDB, Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  };
  vm.runInNewContext(source, context);
  const dataUrl = 'data:image/png;base64,aGVsbG8=';
  const workspace = {
    scenes: [{
      files: [{ name: 'adjunto.png', type: 'image/png', size: 5, dataUrl }],
      layers: [{ items: [
        { type: 'map', name: 'Mapa', sourceDataUrl: dataUrl },
        { type: 'image', name: 'Imagen', dataUrl }
      ] }]
    }]
  };

  const saved = await window.DMSceneAssets.prepareWorkspace(workspace);
  const scene = saved.scenes[0];
  const assets = [scene.files[0], ...scene.layers[0].items];

  for (const asset of assets) {
    assert.match(asset.assetId, /^scene-asset-/);
    assert.equal('dataUrl' in asset, false);
    assert.equal('sourceDataUrl' in asset, false);
    assert.equal('assetUrl' in asset, false);
    const stored = await window.DMSceneAssets.get(asset.assetId);
    assert.equal(stored.blob.size, 5);
  }

  await window.DMSceneAssets.hydrateWorkspace(saved);
  for (const asset of [saved.scenes[0].files[0], ...saved.scenes[0].layers[0].items]) {
    assert.match(asset.assetUrl, /^blob:/);
  }
});

test('direct Blob imports are persisted without converting files to Base64', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  const indexedDB = fakeIndexedDB();
  const window = {};
  vm.runInNewContext(source, {
    window, indexedDB, Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  });
  const blob = new Blob(['binary file'], { type: 'application/pdf' });
  const id = await window.DMSceneAssets.putBlob(blob, 'manual.pdf');
  const stored = await window.DMSceneAssets.get(id);
  assert.equal(stored.name, 'manual.pdf');
  assert.equal(stored.type, 'application/pdf');
  assert.equal(stored.blob.size, blob.size);
});
