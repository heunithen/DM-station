import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('function sheetNumericLimits');
const end = source.indexOf('\nfunction sheetStat', start);
const helpers = source.slice(start, end);
const context = { esc: value => String(value ?? '').replace(/[&<>"']/g, '') };
vm.runInNewContext(helpers + '\nglobalThis.testLimits=sheetNumericLimits;globalThis.testNormalize=normalizeSheetNumericValue;globalThis.testInput=sheetInput;', context);

test('numeric sheet fields expose domain limits in the inputs', () => {
  assert.match(context.testInput('ability:Fuerza', 10), /min="1" max="30"/);
  assert.match(context.testInput('proficiencyBonus', 2), /min="0" max="10"/);
  assert.match(context.testInput('speed', 30), /min="0" max="300"/);
  assert.match(context.testInput('hitPoints', 10), /min="0" max="9999"/);
  assert.match(context.testInput('maxHitPoints', 10), /min="1" max="9999"/);
  assert.match(context.testInput('hitDiceCount', 1), /min="1" max="20"/);
});

test('numeric sheet values are rounded and clamped to their allowed ranges', () => {
  assert.equal(context.testNormalize('ability:Fuerza', -4), 1);
  assert.equal(context.testNormalize('ability:Fuerza', 99), 30);
  assert.equal(context.testNormalize('proficiencyBonus', 99), 10);
  assert.equal(context.testNormalize('speed', -5), 0);
  assert.equal(context.testNormalize('speed', 500), 300);
  assert.equal(context.testNormalize('hitPoints', -1), 0);
  assert.equal(context.testNormalize('maxHitPoints', 0), 1);
  assert.equal(context.testNormalize('hitDiceCount', 99), 20);
});

test('autosave persists normalized values and reports corrections to the user', () => {
  const start = source.indexOf('async function persistCharacterSheetEdits');
  const end = source.indexOf('\nfunction flushSheetAutosave', start);
  const save = source.slice(start, end);
  assert.ok(save.includes('safeValue=limits?normalizeSheetNumericValue(key,value):value'));
  assert.ok(save.includes('character.abilities[ability]=safeValue'));
  assert.ok(save.includes('character.sheet[key]=safeValue'));
  assert.ok(save.includes('Se ajustaron y guardaron los valores fuera de rango'));
});
