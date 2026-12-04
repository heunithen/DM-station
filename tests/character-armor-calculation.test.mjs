import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('function calculateArmorClass(');
const end = source.indexOf('\nfunction sheetArmorControls(', start);
if (start < 0 || end < 0) throw new Error('Armor calculation helpers not found');
const helpers = source.slice(start, end);
const api = vm.runInNewContext(helpers + '\n({calculateArmorClass,buildCharacterInventoryRows,characterArmorProfile})', {
  effectiveAbilityMod: character => Number(character.dexterityModifier ?? 2),
  Number, Math, String, Array, Map, Object
});

test('magical armor uses an explicitly selected base and its magic bonus', () => {
  const character = { dexterityModifier: 2, startingEquipment: ['Armadura +1', 'Escudo'], sheet: {
    equippedArmor: 'Armadura +1', equippedArmorBase: 'Armadura de cuero', armorBonus: 1,
    equippedShield: true, shieldBonus: 3
  }};
  const catalog = [
    { name: 'Armadura +1', type: 'Armadura', armorBase: null, armorMaxDex: null },
    { name: 'Armadura de cuero', type: 'Armadura', armorBase: 11, armorMaxDex: 99 },
    { name: 'Escudo', type: 'Escudo', armorBase: null, armorMaxDex: null }
  ];
  const itemByName = new Map(catalog.map(item => [item.name.toLocaleLowerCase('es'), item]));
  const profile = api.characterArmorProfile(character, api.buildCharacterInventoryRows(character), itemByName);
  assert.equal(profile.needsBase, true);
  assert.equal(profile.armorClass, 17);
});

test('shield bonus can vary and medium armor caps Dexterity', () => {
  const character = { dexterityModifier: 4, startingEquipment: ['Media armadura', 'Escudo'], sheet: {
    equippedArmor: 'Media armadura', equippedShield: true, shieldBonus: 3
  }};
  const catalog = [
    { name: 'Media armadura', type: 'Armadura', armorBase: 15, armorMaxDex: 2 },
    { name: 'Escudo', type: 'Escudo' }
  ];
  const itemByName = new Map(catalog.map(item => [item.name.toLocaleLowerCase('es'), item]));
  const profile = api.characterArmorProfile(character, api.buildCharacterInventoryRows(character), itemByName);
  assert.equal(profile.armorClass, 20);
});

test('the published mini-sheet armor class is derived from current equipment', () => {
  assert.match(source, /const armorClass=characterArmorProfile\(c,buildCharacterInventoryRows\(c\),itemByName\)\.armorClass/);
  assert.match(source, /ac:armorClass/);
});
