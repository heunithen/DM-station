import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [mainHtml, creatorHtml, creatorApp, legacy] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../characters-html/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8'),
  readFile(new URL('../legacy/character-storage.js', import.meta.url), 'utf8')
]);

test('the legacy character storage adapter is retained but not loaded by active entry points', () => {
  assert.ok(!mainHtml.includes('src/character-storage.js'));
  assert.ok(!creatorHtml.includes('src/character-storage.js'));
  assert.ok(!creatorApp.includes("from '../../src/character-storage.js'"));
  assert.ok(legacy.includes('dm-station-characters'));
  assert.ok(creatorApp.includes("from './storage.js'"));
});
