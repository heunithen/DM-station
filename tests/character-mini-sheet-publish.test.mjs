import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('async function publishHtmlCharacters()');
const end = source.indexOf('\nwindow.addEventListener', start);
const publish = source.slice(start, end);

test('published mini sheets include the proficiency, language, spell and combat fields they render', () => {
  for (const field of [
    'skillExpertise','savingThrowProficiencies','languages','speciesTraits',
    'backgroundFeatChoices','speciesFeatChoices','speciesExtraFeat','hitDice',
    'inspiration','spellChoices','classCantrips','classSpells','wizardSpellbook',
    'backgroundMagic','speciesMagic','spellcastingAbility','spellSaveDc',
    'spellAttackBonus','toolProficiencies','armorProficiencies',
    'weaponProficiencies','weaponMasteries','gold'
  ]) assert.ok(publish.includes(field + ':') || (['spellSaveDc','spellAttackBonus'].includes(field) && publish.includes(field + ',')), field);
  assert.ok(publish.includes('loadCatalog(\'items\')'));
  assert.ok(publish.includes('characterArmorProfile(c,buildCharacterInventoryRows(c),itemByName)'));
});
