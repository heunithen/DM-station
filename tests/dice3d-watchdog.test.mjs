import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../assets/dice3d.js', import.meta.url), 'utf8');

test('the 3D dice watchdog covers asynchronous GLB loading', () => {
  const render = source.slice(source.indexOf('export async function render('), source.indexOf('let iconMount'));
  assert.ok(render.indexOf('const watchdog = setTimeout') < render.indexOf('const dice = await Promise.all'));
  assert.match(render, /La carga o animación 3D superó el tiempo límite/);
  assert.match(render, /disposeObject\(group\)/);
  assert.match(render, /clearTimeout\(watchdog\)/);
});
