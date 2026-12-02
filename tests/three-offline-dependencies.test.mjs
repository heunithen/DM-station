import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const vendorFiles = [
  'assets/vendor/three/build/three.module.js',
  'assets/vendor/three/build/three.core.js',
  'assets/vendor/three/examples/jsm/loaders/GLTFLoader.js',
  'assets/vendor/three/examples/jsm/utils/BufferGeometryUtils.js',
  'assets/vendor/three/examples/jsm/environments/RoomEnvironment.js'
];

test('Three.js import map resolves to local vendor modules', () => {
  const html = read('index.html');
  const calibration = read('calibracion-d20.html');
  assert.match(html, /"three":"\.\/assets\/vendor\/three\/build\/three\.module\.js"/);
  assert.match(html, /"three\/addons\/":"\.\/assets\/vendor\/three\/examples\/jsm\//);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net\/npm\/three/);
  assert.match(calibration, /"three":"\.\/assets\/vendor\/three\/build\/three\.module\.js"/);
  assert.match(calibration, /"three\/addons\/":"\.\/assets\/vendor\/three\/examples\/jsm\//);
  assert.doesNotMatch(calibration, /cdn\.jsdelivr\.net\/npm\/three/);
});

test('all Three.js runtime modules are stored in the repository', () => {
  for (const path of vendorFiles) {
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), 'missing local dependency: ' + path);
  }
  assert.ok(existsSync(new URL('../assets/vendor/three/LICENSE', import.meta.url)));
});

test('service worker precaches every local Three.js runtime dependency', () => {
  const sw = read('sw.js');
  for (const path of vendorFiles) assert.ok(sw.includes("'./" + path + "'"), 'not precached: ' + path);
  assert.doesNotMatch(sw, /cdn\.jsdelivr\.net/);
});

test('dice renderer continues to use the Three.js GLTF and environment addons', () => {
  const dice = read('assets/dice3d.js');
  assert.match(dice, /from 'three'/);
  assert.match(dice, /from 'three\/addons\/loaders\/GLTFLoader\.js'/);
  assert.match(dice, /from 'three\/addons\/environments\/RoomEnvironment\.js'/);
});
