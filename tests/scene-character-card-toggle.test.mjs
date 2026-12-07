import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const core = read('src/workspace/workspace-core.js');
const panels = read('src/workspace/workspace-panels.js');
const creator = read('characters-html/js/app.js');
const styles = read('src/workspace/styles/06-dice-character.css');

test('scene character compact state mirrors the character library card content', () => {
  assert.match(core, /scene-character-library-card character-card/);
  assert.match(core, /class="library-portrait"/);
  assert.match(core, /it\.species\|\|'Especie pendiente'/);
  assert.match(core, /it\.concept\|\|'Sin concepto registrado\.'/);
  assert.match(creator, /concept:c\.concept\|\|''/);
  assert.match(styles, /#sceneElements \.scene-character-library-card/);
});

test('scene character cards expand and collapse in place on double click', () => {
  assert.match(core, /scene-character-expanded/);
  assert.match(core, /scene-character-full-sheet/);
  assert.match(core, /embedSheet=/);
  assert.match(core, /scene-character-sheet-handle/);
  assert.match(core, /data-expanded="true"/);
  assert.match(core, /lastCharacterCardPointer/);
  assert.match(core, /now-previous\.time<450/);
  assert.match(core, /Math\.hypot\(e\.clientX-previous\.x,e\.clientY-previous\.y\)<9/);
  assert.match(core, /currentItem\.expanded=currentItem\.expanded!==true;render\(\);persist\(\)/);
  assert.match(core, /document\.querySelectorAll\('\.canvas-note,[^']*\.scene-character-card/);
  assert.match(core, /\.stage-tools,[^']*\.scene-character-card/);
  assert.match(core, /const itemStyle=pos\+'transform:scale\('/);
  assert.match(styles, /#sceneElements \.scene-character-expanded/);
  assert.match(styles, /scene-character-full-sheet/);
  assert.match(styles, /cursor:grab/);
});

test('scene character cards remain synchronized with the library without losing scene state', () => {
  assert.match(panels, /function syncSceneCharacterSnapshots\(characters\)/);
  assert.match(panels, /Object\.assign\(item,latest,placement,\{characterId:item\.characterId\}\)/);
  assert.match(panels, /syncSceneCharacterSnapshots\(sceneCharacters\)/);
  assert.match(panels, /const placement=\{type:item\.type,x:item\.x,y:item\.y,scale:item\.scale,expanded:item\.expanded/);
});
