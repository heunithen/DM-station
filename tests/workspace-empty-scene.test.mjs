import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [scene, tools, core] = await Promise.all([
  read('../src/workspace/workspace-scene.js'),
  read('../src/workspace/workspace-tools.js'),
  read('../src/workspace/workspace-core.js')
]);

test('scene context menu and world coordinate helper tolerate an empty campaign', () => {
  assert.match(scene, /sceneCore\.getScene\(\)\?\.viewport/);
  assert.match(scene, /function showSceneContextMenu\(e\)\s*\{\s*e\.preventDefault\(\);const activeScene=sceneCore\.getScene\(\);if\(!activeScene\)\{closeSceneContextMenu\(\);return;\}/);
});

test('initiative reports that a scene is required instead of dereferencing an absent scene', () => {
  assert.match(tools, /function initInitiativeModule\(\)\s*\{\s*const data=toolsCore\.getScene\(\);if\(!data\)\{\$\('#moduleBody'\)\.innerHTML=.*?Crea una escena primero para usar la iniciativa/);
});

test('encounter builder can open without a scene but guards scene-bound save and placement actions', () => {
  assert.match(tools, /saved=toolsCore\.getScene\(\)\?\.encounters\|\|\[\]/);
  assert.match(tools, /const placeEncounter=enc=>\{const activeScene=toolsCore\.getScene\(\);if\(!activeScene\)return toolsCore\.notify\('Crea una escena primero para colocar el encuentro\.'/);
  assert.match(tools, /\$\('#encSave'\)\.onclick=\(\)=>\{const activeScene=toolsCore\.getScene\(\);if\(!activeScene\)return toolsCore\.notify\('Crea una escena primero para guardar el encuentro\.'/);
});

test('spell and rule cards require an active scene before placement', () => {
  assert.match(tools, /Crea una escena primero para colocar una carta de conjuro/);
  assert.match(tools, /Crea una escena primero para colocar una regla/);
});

test('core rejects scene item placement safely when no scene exists', () => {
  assert.match(core, /function addSceneItem\(kind,item\)\s*\{\s*const target=scene\(\);\s*if\(!target\)\{DMWorkspaceCore\.notify\('Crea una escena primero para colocar elementos\.'\);return false;\}/);
});
