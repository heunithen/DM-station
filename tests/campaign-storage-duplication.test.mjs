import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');

test('the active workspace is not written twice to localStorage', () => {
  assert.ok(!source.includes("localStorage.setItem('dmstation-workspace-v4'"));
  const start = source.indexOf('function saveCampaignCollection(');
  const end = source.indexOf('\nfunction parseBackupCollection', start);
  const save = source.slice(start, end);
  assert.ok(save.indexOf("localStorage.setItem(CAMPAIGNS_KEY,serialized)") < save.indexOf("localStorage.removeItem('dmstation-workspace-v4')"));
  assert.ok(source.includes("localStorage.getItem('dmstation-workspace-v4')"));
});
