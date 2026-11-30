import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterStorage } from '../../src/character-storage.js';

test('local character storage supports create, update, list and delete', async () => {
  const id = 'test-character-' + Date.now();
  const original = { id, name: 'Aventurera', sections: [{ name: 'PERSONAJE', stats: [] }], portrait: 'data:image/png;base64,AA==' };
  const created = await CharacterStorage.save(original);
  assert.equal(created.id, id);
  assert.equal(created.name, 'Aventurera');
  assert.ok(created.createdAt);
  assert.ok(created.updatedAt);
  assert.equal((await CharacterStorage.get(id)).name, 'Aventurera');

  const updated = await CharacterStorage.save({ ...created, name: 'Aventurera editada' });
  assert.equal(updated.name, 'Aventurera editada');
  assert.equal(updated.createdAt, created.createdAt);
  assert.ok(updated.updatedAt >= created.updatedAt);

  const records = await CharacterStorage.list();
  assert.ok(records.some(record => record.id === id && record.name === 'Aventurera editada'));

  await CharacterStorage.remove(id);
  assert.equal(await CharacterStorage.get(id), null);
  assert.ok(!(await CharacterStorage.list()).some(record => record.id === id));
});
