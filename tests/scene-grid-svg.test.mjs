import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
const helperStart = source.indexOf('function buildMapGridSvg(');
const helperEnd = source.indexOf('function renderSceneGridOverlays', helperStart);
const helper = source.slice(helperStart, helperEnd).trim();
if (helperStart < 0 || helperEnd < 0 || !helper) throw new Error('buildMapGridSvg helper not found');
const buildMapGridSvg = vm.runInNewContext('(' + helper + ')');

test('grid SVG is regenerated from validated settings, never trusted from stored markup', () => {
  const svg = buildMapGridSvg(1000, 800, { color: 'red" onload="alert(1)', size: 50, thickness: 1, opacity: 55 });
  assert.ok(svg.includes('stroke="#ffffff"'));
  assert.ok(!svg.includes('alert(1)'));
  const start = source.indexOf('function renderSceneGridOverlays()');
  const end = source.indexOf('\nfunction ', start + 10);
  const render = source.slice(start, end);
  assert.ok(render.includes('layer.innerHTML=buildMapGridSvg('));
  assert.ok(!render.includes('item.gridSvg'));
});
