import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [panels,scene,assets] = await Promise.all([
  readFile(new URL('../src/workspace/workspace-panels.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/workspace/workspace-scene.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/workspace/scene-assets.js', import.meta.url), 'utf8')
]);

test('imported scene files and maps use the managed asset URL cache', () => {
  const fileImport = panels.slice(panels.indexOf("if(name==='Archivos')"), panels.indexOf("if(name==='Capas')", panels.indexOf("if(name==='Archivos')")));
  const mapImport = scene.slice(scene.indexOf("if(action==='import-map')"), scene.indexOf("if(action===", scene.indexOf("if(action==='import-map')") + 20));
  assert.ok(fileImport.includes("call('assets','getUrl',assetId)"));
  assert.ok(!fileImport.includes('URL.createObjectURL(file)'));
  assert.ok(mapImport.includes("call('assets','getUrl',assetId)"));
  assert.ok(!mapImport.includes('URL.createObjectURL(file)'));
  assert.ok(/urlCache\.set\(id,\s*url\)/.test(assets));
  assert.ok(assets.includes('URL.revokeObjectURL(url)'));
});
