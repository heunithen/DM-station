import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const editorial = await readFile(new URL('../src/workspace/styles/12-editorial-polish.css', import.meta.url), 'utf8');
const design = await readFile(new URL('../src/workspace/styles/02-design-system.css', import.meta.url), 'utf8');
const formatting = await readFile(new URL('../src/workspace/styles/05-content-formatting.css', import.meta.url), 'utf8');
const character = await readFile(new URL('../src/workspace/styles/06-dice-character.css', import.meta.url), 'utf8');

test('la capa editorial mejora los elementos reales del statblock, no solo etiquetas pre', () => {
  for (const selector of [
    '#sceneElements .scene-statblock .monster-statblock',
    '#sceneElements .scene-statblock .monster-statblock-action',
    '#sceneElements .scene-statblock .monster-statblock-section',
    '#module .bestiary-description .monster-statblock'
  ]) assert.ok(formatting.includes(selector), `Falta el selector efectivo: ${selector}`);
  assert.match(design, /\.monster-statblock-action/);
});

test('las tarjetas de escena tienen tipografía legible y crecimiento según contenido', () => {
  assert.match(formatting, /#sceneElements \.scene-statblock\s*\{[^}]*max-height:none/s);
  assert.match(formatting, /#sceneElements \.scene-rule-card>div\s*\{[^}]*font-size:13px/s);
  assert.match(formatting, /#sceneElements \.scene-spell-card>p\s*\{[^}]*font:12px\/1\.62/s);
});

test('los paneles de herramientas aprovechan más ancho y se adaptan a pantallas pequeñas', () => {
  assert.match(editorial, /#module\.module:not\(\.module-wide\)\s*\{[^}]*440px/s);
  assert.match(editorial, /#module\.module\.module-wide\s*\{[^}]*820px/s);
  assert.match(editorial, /@media\(max-width:650px\)[\s\S]*#module\.module\.module-wide/);
});


test('la minificha queda más compacta y el statblock distingue sus secciones', () => {
  assert.match(editorial, /\.character-mini-card\.character-summary-card\s*\{[^}]*width:760px/s);
  assert.match(formatting, /\.monster-statblock-section\s*\{[^}]*text-transform:uppercase/s);
  assert.match(formatting, /\.monster-statblock-profile\s*\{[^}]*font-weight:700/s);
});

test('las cartas de conjuro mantienen el cuerpo original sobre fondo pergamino', async () => {
  const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
  assert.ok(core.includes("<p>'+esc(it.description||'')+'</p>"));
  assert.ok(!core.includes('class="spell-card-text"'));
  assert.ok(!editorial.includes('#sceneElements .scene-spell-card .spell-card-text'));
});


test('la minificha presenta rasgos y dotes en bloques legibles', async () => {
  const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
  assert.ok(core.includes('class="cyber-sheet-trait"'));
  assert.ok(core.includes('class="cyber-sheet-trait cyber-sheet-feat"'));
  assert.match(character, /#sceneElements \.cyber-character-sheet \.cyber-sheet-trait>b\s*\{[^}]*font:700 12px\/1\.25/s);
  assert.match(character, /#sceneElements \.cyber-character-sheet \.cyber-sheet-trait>p\s*\{[^}]*font:11px\/1\.45/);
  assert.match(editorial, /width:760px/);
});


test('la minificha muestra las 18 habilidades y diferencia competencia y pericia', async () => {
  const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
  for (const skill of ['Acrobacias','Arcanos','Atletismo','Engaño','Historia','Interpretación','Intimidación','Investigación','Juego de Manos','Medicina','Naturaleza','Percepción','Perspicacia','Persuasión','Religión','Sigilo','Supervivencia','Trato con Animales']) {
    assert.ok(core.includes("['"+skill+"'"), 'Falta la habilidad '+skill);
  }
  assert.ok(core.includes("class=\"cyber-skill-row'+(v.trained?' is-proficient':'')+'\""));
  assert.ok(core.includes("v.expertise?'●●':v.trained?'●':'—'"));
  assert.match(character, /\.cyber-character-sheet \.cyber-skill-row>em/);
});
