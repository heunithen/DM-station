import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const core = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
const app = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const helperSource = core.match(/function miniAbilityModifier\(raw,explicitModifier=false\)\{[\s\S]*?\n\}/)?.[0];
if (!helperSource) throw new Error('miniAbilityModifier helper not found');
const miniAbilityModifier = vm.runInNewContext('(' + helperSource + ')');

test('signed ability modifiers are never reinterpreted as ability scores', () => {
  assert.equal(miniAbilityModifier('-1'), -1);
  assert.equal(miniAbilityModifier('+2'), 2);
  assert.equal(miniAbilityModifier('+3'), 3);
  assert.equal(miniAbilityModifier('+5'), 5);
  assert.equal(miniAbilityModifier('15'), 2);
  assert.equal(miniAbilityModifier(15), 2);
});

test('character publication declares the score/modifier contract explicitly', () => {
  assert.ok(app.includes('abilityModifiers:abilities,abilityScores,abilityValueType:\'modifier\''));
  assert.ok(core.includes('it.abilityModifiers?.[name]'));
});
