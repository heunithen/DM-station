import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { Blob } from 'node:buffer';

function fakeWorkspaceCore() {
  const modules = new Map();
  return {
    modules,
    window: { DMWorkspaceCore: { registerModule(name, api) { modules.set(name, api); } } }
  };
}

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
  const core = fakeWorkspaceCore();
  const context = {
    window: core.window, indexedDB, Blob, fetch, URL, Date, Math, Promise, Error,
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

  const assetService = core.modules.get('assets');
  assert.ok(assetService, 'scene-assets must register its API with the workspace core');
  const saved = await assetService.prepareWorkspace(workspace);
  const scene = saved.scenes[0];
  const items = [scene.files[0], ...scene.layers[0].items];

  for (const asset of items) {
    assert.match(asset.assetId, /^scene-asset-/);
    assert.equal('dataUrl' in asset, false);
    assert.equal('sourceDataUrl' in asset, false);
    assert.equal('assetUrl' in asset, false);
    const stored = await assetService.get(asset.assetId);
    assert.equal(stored.blob.size, 5);
  }

  await assetService.hydrateWorkspace(saved);
  for (const asset of [saved.scenes[0].files[0], ...saved.scenes[0].layers[0].items]) {
    assert.match(asset.assetUrl, /^blob:/);
  }
});

test('direct Blob imports are persisted without converting files to Base64', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  const indexedDB = fakeIndexedDB();
  const core = fakeWorkspaceCore();
  vm.runInNewContext(source, {
    window: core.window, indexedDB, Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  });
  const blob = new Blob(['binary file'], { type: 'application/pdf' });
  const assets = core.modules.get('assets');
  assert.ok(assets, 'scene-assets must register its API with the workspace core');
  const id = await assets.putBlob(blob, 'manual.pdf');
  const stored = await assets.get(id);
  assert.equal(stored.name, 'manual.pdf');
  assert.equal(stored.type, 'application/pdf');
  assert.equal(stored.blob.size, blob.size);
});

test('a blocked IndexedDB open can be retried on the next operation', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  let opens = 0;
  const names = new Set();
  const db = {
    objectStoreNames: { contains: name => names.has(name) },
    createObjectStore(name) { names.add(name); },
    transaction() {
      return { objectStore: () => ({
        get() {
          const request = {};
          setImmediate(() => { request.result = undefined; request.onsuccess?.(); });
          return request;
        }
      }) };
    }
  };
  const indexedDB = {
    open() {
      const request = {};
      opens += 1;
      setImmediate(() => {
        if (opens === 1) request.onblocked?.();
        else {
          request.result = db;
          request.onupgradeneeded?.();
          request.onsuccess?.();
        }
      });
      return request;
    }
  };
  const core = fakeWorkspaceCore();
  vm.runInNewContext(source, {
    window: core.window, indexedDB, Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  });
  const assets = core.modules.get('assets');
  await assert.rejects(assets.get('missing'), /bloqueado/);
  assert.equal(await assets.get('missing'), null);
  assert.equal(opens, 2, 'the second operation must open a fresh IndexedDB request');
});

test('scene asset imports enforce a size cap and matching supported MIME/extension', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  const core = fakeWorkspaceCore();
  vm.runInNewContext(source, {
    window: core.window, indexedDB: fakeIndexedDB(), Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  });
  const assets = core.modules.get('assets');
  assert.equal(assets.validateBlob(new Blob(['image'], { type: 'image/png' }), 'mapa.png'), true);
  assert.throws(() => assets.validateBlob(new Blob(['pdf'], { type: 'application/pdf' }), 'mapa.png'), /no coinciden/);
  assert.throws(() => assets.validateBlob(new Blob(['svg'], { type: 'image/svg+xml' }), 'vector.svg'), /no está admitido/);
  const oversized = new Blob([new Uint8Array(25 * 1024 * 1024 + 1)], { type: 'application/pdf' });
  assert.throws(() => assets.validateBlob(oversized, 'manual.pdf'), /25 MB/);
});

test('scene asset batches enforce a total 100 MB limit before writing', async () => {
  const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
  const core = fakeWorkspaceCore();
  vm.runInNewContext(source, {
    window: core.window, indexedDB: fakeIndexedDB(), Blob, fetch, URL, Date, Math, Promise, Error,
    globalThis: { crypto: null, navigator: {} }
  });
  const assets = core.modules.get('assets');
  const file = Object.create(Blob.prototype);
  Object.defineProperties(file, {
    size: { value: 25 * 1024 * 1024 },
    type: { value: 'application/pdf' },
    name: { value: 'manual.pdf' }
  });
  assert.equal(assets.validateBatch([file, file, file]), true);
  assert.throws(() => assets.validateBatch([file, file, file, file, file]), /100 MB/);
});
