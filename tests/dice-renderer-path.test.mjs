import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const source = readFileSync(new URL('../src/workspace/dice-log.js', import.meta.url), 'utf8');
const rendererPath = '../../assets/dice3d.js';

test('dice log imports the renderer from the repository assets directory', () => {
  assert.ok(source.includes("import('" + rendererPath + "')"));
  assert.ok(!source.includes("import('./assets/dice3d.js')"));
  assert.ok(existsSync(new URL('../src/workspace/' + rendererPath, import.meta.url)));
});
