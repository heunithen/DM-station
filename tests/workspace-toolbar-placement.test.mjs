import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('move, scale and delete tools appear before the module tools with a separator', () => {
  const html = read('index.html');
  const railStart = html.indexOf('<nav class="rail"');
  const railEnd = html.indexOf('</nav>', railStart);
  const rail = html.slice(railStart, railEnd);
  const editTools = rail.indexOf('class="rail-edit-tools"');
  const separator = rail.indexOf('class="rail-tool-separator"');
  const characters = rail.indexOf('data-module="Personajes"');
  assert.ok(editTools >= 0 && separator > editTools && characters > separator);
  assert.match(rail, /data-workspace-tool="select"/);
  assert.match(rail, /data-workspace-tool="scale"/);
  assert.match(rail, /data-workspace-tool="delete"/);
});

test('workspace core binds edit modes to the main rail and does not create a floating toolbar', () => {
  const core = read('src/workspace/workspace-core.js');
  assert.match(core, /querySelector\('\.rail-edit-tools'\)/);
  assert.doesNotMatch(core, /appendChild\(workspaceToolbar\)/);
});


test('workspace selection supports Ctrl multi-select and marquee with purple active state',()=>{const core=read('src/workspace/workspace-core.js');const controls=read('src/workspace/styles/03-dice-controls.css');const selectionStyles=read('src/workspace/styles/10-scene-navigation.css');assert.match(core,/e\.ctrlKey\|\|e\.metaKey/);assert.match(core,/workspace-selection-marquee/);assert.match(core,/selectedObjects\.add\(n\.dataset\.object\)/);assert.match(controls,/background:#493765/);assert.match(selectionStyles,/\.workspace-selection-marquee/);});

test('Delete key removes selected scene objects without hijacking text editing',()=>{
  const core=read('src/workspace/workspace-core.js');
  assert.match(core,/e\.key!=='Delete'/);
  assert.match(core,/deleteSelectedSceneObjects\(\)/);
  assert.match(core,/selectedObjects\.size\?\[\.\.\.selectedObjects\]/);
  assert.match(core,/selectedItem\?\[selectedItem\.layer\+'\:'\+selectedItem\.item\]/);
  assert.match(core,/input,textarea,select,\[contenteditable="true"\]/);
  assert.match(core,/selectedObjects\.clear\(\);selectedItem=null/);
});
