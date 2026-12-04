import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('3D dice and workspace CSS honor prefers-reduced-motion', async () => {
  const [dice, css] = await Promise.all([
    readFile(new URL('../assets/dice3d.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/workspace/styles/02-design-system.css', import.meta.url), 'utf8')
  ]);
  assert.ok(dice.includes("window.matchMedia('(prefers-reduced-motion: reduce)').matches"));
  assert.ok(dice.includes('const duration = reduced ? 0 : 2300'));
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(css.includes('animation-duration:.01ms!important'));
  assert.ok(css.includes('transition-duration:.01ms!important'));
});
