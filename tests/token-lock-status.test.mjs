import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('tokens render three independently editable stat bubbles and a separate editable name', () => {
  const core = read('src/workspace/workspace-core.js');
  assert.match(core, /data-token-stat="hp"/);
  assert.match(core, /data-token-stat="maxHp"/);
  assert.match(core, /data-token-stat="tempHp"/);
  assert.match(core, /data-token-stat="ac"/);
  assert.match(core, /data-token-name/);
  assert.match(core, /token-hp-bubble/);
  assert.match(core, /token-temp-bubble/);
  assert.match(core, /token-ac-bubble/);
  assert.match(core, /addEventListener\('input'/);
  assert.match(core, /addEventListener\('change'/);
});

test('scene elements can be locked and tokens can be marked used from the context menu', () => {
  const core = read('src/workspace/workspace-core.js');
  const scene = read('src/workspace/workspace-scene.js');
  const styles = read('src/workspace/styles/10-scene-navigation.css');
  assert.match(scene, /data-scene-action="toggle-lock"/);
  assert.match(scene, /data-scene-action="toggle-used"/);
  assert.match(scene, /source\.locked=!source\.locked/);
  assert.match(scene, /source\.used=!source\.used/);
  assert.match(core, /if\(currentItem\?\.locked\)return/);
  assert.match(core, /!item\.locked/);
  assert.match(core, /object-locked/);
  assert.match(styles, /\.token\.token-used\s*\{\s*filter:\s*grayscale\(1\)/);
  assert.match(styles, /\.token-hp-bubble/);
  assert.match(styles, /\.token-temp-bubble/);
  assert.match(styles, /\.token-ac-bubble/);
});
