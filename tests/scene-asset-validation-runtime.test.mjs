import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8');
const start = source.indexOf('const MAX_SCENE_ASSET_BYTES');
const end = source.indexOf('function openDB()', start);
assert.ok(start >= 0 && end > start, 'No se encontró el bloque de validación de archivos.');
const validationSource = source.slice(start, end);

const sandbox = { Blob };
runInNewContext(
  validationSource + '; globalThis.validateBlob = validateBlob; globalThis.validateBatch = validateBatch;',
  sandbox
);

function fakeBlob(size, name, type = 'image/png') {
  const blob = Object.create(Blob.prototype);
  Object.defineProperties(blob, {
    size: { value: size },
    name: { value: name },
    type: { value: type }
  });
  return blob;
}

test('scene asset validation enforces size, MIME and extension rules', () => {
  const limit = 25 * 1024 * 1024;
  assert.equal(sandbox.validateBlob(fakeBlob(limit, 'map.png'), 'map.png'), true);
  assert.throws(() => sandbox.validateBlob(fakeBlob(limit + 1, 'large.png'), 'large.png'), /25 MB/);
  assert.throws(() => sandbox.validateBlob(fakeBlob(10, 'fake.png', 'image/jpeg'), 'fake.png'), /no coinciden/);
  assert.throws(() => sandbox.validateBlob(fakeBlob(10, 'payload.exe', 'application/octet-stream'), 'payload.exe'), /no reconoce el formato/);
  assert.throws(() => sandbox.validateBlob(fakeBlob(0, 'empty.png'), 'empty.png'), /vacío/);
});

test('scene asset batch validation enforces the 100 MB aggregate limit', () => {
  const limit = 25 * 1024 * 1024;
  const fourFiles = Array.from({ length: 4 }, (_, i) => fakeBlob(limit, 'map-' + i + '.png'));
  assert.equal(sandbox.validateBatch(fourFiles), true);
  assert.throws(() => sandbox.validateBatch([...fourFiles, fakeBlob(1, 'extra.png')]), /100 MB/);
});
