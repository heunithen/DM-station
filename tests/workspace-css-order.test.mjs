import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const normalizeRuleBoundary = source => source.replace(/\s*\{/g, '{');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const stylesheets = [...html.matchAll(/<link[^>]+href=["']([^"']+\.css(?:\?[^"']*)?)["'][^>]*>/g)]
  .map(match => match[1])
  .filter(path => path.includes('/workspace/styles/'));

test('workspace stylesheets load once in the documented numeric cascade order', async () => {
  const expected = ['01-base','01-scene-canvas','01-workspace-panels','01-tool-catalogs','01-notes-music-rules','01-grid-map-responsive','02-design-system','03-dice-controls','04-campaign-panels','05-content-formatting','06-dice-character','07-final-overrides','08-character-color-system','09-journal','10-scene-navigation','11-welcome-screen','12-editorial-polish'].map(name => './src/workspace/styles/' + name);
  const actual = stylesheets.map(path => path.replace(/\.css(?:\?.*)?$/, ''));
  assert.deepEqual(actual, expected);
  assert.equal(new Set(stylesheets).size, stylesheets.length, 'No se deben cargar hojas duplicadas.');
  for (const path of stylesheets) {
    await stat(new URL('../' + path.replace(/^\.\//, ''), import.meta.url));
  }
});

test('scene-tree styles belong to scene-navigation, not the generic final-overrides file', async () => {
  const navigation = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8'));
  const overrides = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8'));
  for (const selector of ['.tree-eye', '.tree-object-eye', '.tree-scene-row', '.tree-object-row', '.tree-delete', '.folder-row', '.right-tabs .right-tab', '.properties-field', '.properties-actions', '.right .properties-pane']) {
    assert.ok(navigation.includes(selector), 'Falta ' + selector + ' en scene-navigation.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('campaign card styles belong to campaign-panels, not final-overrides', async () => {
  const campaigns = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/04-campaign-panels.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  for (const selector of ['.campaign-card-wrap', '.campaign-card-open', '.campaign-delete']) {
    assert.ok(campaigns.includes(selector), 'Falta ' + selector + ' en campaign-panels.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('editing rail controls belong to dice-controls, not final-overrides', async () => {
  const controls = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/03-dice-controls.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  for (const selector of ['.rail-edit-tools .workspace-tool', '.rail-edit-tools .workspace-tool.active', '.rail-tool-separator', '.rail-edit-tools .workspace-tool-icon']) {
    assert.ok(controls.includes(selector), 'Falta ' + selector + ' en dice-controls.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('scene token presentation belongs to scene-navigation, not final-overrides', async () => {
  const navigation = await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8');
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  for (const selector of ['#sceneElements .token', '#sceneElements .token .token-bubble', '#sceneElements .token .token-hp-bubble', '#sceneElements .token .token-ac-bubble', '#sceneElements .token .token-temp-bubble', '#sceneElements .token .token-name-input', '#sceneElements .scene-lock-badge', '#sceneElements .token .token-label-hp']) {
    assert.ok(navigation.includes(selector), 'Falta ' + selector + ' en scene-navigation.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('tool reading typography belongs to content-formatting, not editorial-polish', async () => {
  const formatting = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/05-content-formatting.css', import.meta.url), 'utf8'));
  const editorial = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/12-editorial-polish.css', import.meta.url), 'utf8'));
  for (const selector of ['#moduleBody{', '#moduleBody h1', '#moduleBody h2', '#moduleBody .bestiary-description pre', '#moduleBody .spell-card-text', '#moduleBody .rule-description p']) {
    assert.ok(formatting.includes(selector), 'Falta ' + selector + ' en content-formatting.');
    if (selector !== '#moduleBody{') assert.ok(!editorial.includes(selector), selector + ' no debe permanecer en editorial-polish.');
  }
});

test('mini character sheet detail styles belong to dice-character, not editorial-polish', async () => {
  const character = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/06-dice-character.css', import.meta.url), 'utf8'));
  const editorial = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/12-editorial-polish.css', import.meta.url), 'utf8'));
  for (const selector of ['.cyber-character-sheet .cyber-sheet-trait', '.cyber-character-sheet .cyber-skill-row', '.cyber-character-sheet .cyber-sheet-saves', '.cyber-character-sheet .cyber-sheet-gold', '.cyber-character-sheet .cyber-sheet-spells']) {
    assert.ok(character.includes(selector), 'Falta ' + selector + ' en dice-character.');
    assert.ok(!editorial.includes(selector), selector + ' no debe permanecer en editorial-polish.');
  }
});

test('scene document and statblock formatting belongs to content-formatting', async () => {
  const formatting = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/05-content-formatting.css', import.meta.url), 'utf8'));
  const editorial = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/12-editorial-polish.css', import.meta.url), 'utf8'));
  for (const selector of ['#sceneElements .scene-rule-card header{', '#sceneElements .scene-spell-card header{', '#sceneElements .scene-statblock header b{', '#sceneElements .scene-statblock .monster-statblock{', '#module .bestiary-description .monster-statblock{', '#module .spell-description{']) {
    assert.ok(formatting.includes(selector), 'Falta ' + selector + ' en content-formatting.');
    assert.ok(!editorial.includes(selector), selector + ' no debe permanecer en editorial-polish.');
  }
});

test('scene tree typography belongs to scene-navigation, not editorial-polish', async () => {
  const navigation = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8'));
  const editorial = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/12-editorial-polish.css', import.meta.url), 'utf8'));
  for (const selector of ['.right .folder-name', '.right .tree-scene', '.right .tree-layer-name', '.right .tree-object']) {
    assert.ok(navigation.includes(selector), 'Falta ' + selector + ' en scene-navigation.');
    assert.ok(!editorial.includes(selector), selector + ' no debe permanecer en editorial-polish.');
  }
});

test('DM reference cards belong to content-formatting, not final-overrides', async () => {
  const formatting = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/05-content-formatting.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  assert.ok(formatting.includes('#dmReferenceScreen .dm-column > .dm-card'));
  assert.ok(!overrides.includes('dmReferenceScreen'));
});

test('quick dice dock presentation belongs to dice-character, not final-overrides', async () => {
  const dice = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/06-dice-character.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  for (const selector of ['.stage-tools .quick-die-roll', '#quickDiceDock .quick-die-roll', '#quickDiceDock .quick-die-roll>.quick-die-roll-icon']) {
    assert.ok(dice.includes(selector), 'Falta ' + selector + ' en dice-character.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('scene note colors belong to journal, not final-overrides', async () => {
  const journal = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/09-journal.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  for (const selector of ['#sceneElements .canvas-note[data-note-color="yellow"]', '#sceneElements .canvas-note[data-note-color="blue"]', '#sceneElements .canvas-note[data-note-color="green"]', '#sceneElements .canvas-note[data-note-color="pink"]', '#sceneElements .canvas-note[data-note-color="purple"]']) {
    assert.ok(journal.includes(selector), 'Falta ' + selector + ' en journal.');
    assert.ok(!overrides.includes(selector), selector + ' no debe permanecer en final-overrides.');
  }
});

test('selection marquee belongs to scene-navigation, not final-overrides', async () => {
  const navigation = normalizeRuleBoundary(await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8'));
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  assert.ok(navigation.includes('.workspace-selection-marquee'));
  assert.ok(!overrides.includes('.workspace-selection-marquee'));
});

test('remaining final-overrides are limited to module panel typography', async () => {
  const overrides = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  assert.ok(overrides.includes('#moduleTitle'));
  assert.ok(overrides.includes('#moduleBody h1'));
  for (const selector of ['dmReferenceScreen', 'quick-die-roll', 'quickDiceDock', 'canvas-note', 'workspace-selection-marquee']) {
    assert.ok(!overrides.includes(selector), selector + ' ya debe tener una hoja propietaria.');
  }
});
