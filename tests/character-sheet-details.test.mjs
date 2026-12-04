import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SPECIES_RULES } from '../characters-html/js/builder-data.js';

const app = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../characters-html/css/styles.css', import.meta.url), 'utf8');

function extract(start, end) {
  const from = app.indexOf(start);
  assert.notEqual(from, -1, `No se encontró ${start}`);
  const to = app.indexOf(end, from);
  assert.notEqual(to, -1, `No se encontró el final de ${start}`);
  return app.slice(from, to);
}

test('el equipo inicial conserva el último objeto antes de la cantidad de monedas', () => {
  const parserSource = extract('function parseStartingEquipment(', 'function getSelectedStartingEquipment');
  const parseStartingEquipment = new Function('resolveStartingItem', `${parserSource}; return parseStartingEquipment;`)(
    name => ({ name, resolved: true })
  );
  const result = parseStartingEquipment('2 dagas, espada corta, arco corto, 20 flechas, aljaba, paquete de ladrón y 8 po.');
  assert.equal(result.currencyGold, 8);
  assert.deepEqual(result.items.map(item => item.name), [
    'dagas', 'espada corta', 'arco corto', 'flechas', 'aljaba', 'paquete de ladrón'
  ]);
  assert.equal(result.items[0].quantity, 2);
});

test('la alternativa de dinero del trasfondo se suma al inventario', () => {
  assert.ok(app.includes("builder.backgroundEquipmentChoice==='B'?'50 po'"));
  assert.ok(app.includes('currencyGold:bg.currencyGold+cl.currencyGold'));
});

test('cada especie tiene un tamaño fijo o una elección explícita permitida', () => {
  assert.deepEqual(SPECIES_RULES.Aasimar.sizes, ['Mediano', 'Pequeño']);
  assert.deepEqual(SPECIES_RULES.Humano.sizes, ['Mediano', 'Pequeño']);
  assert.deepEqual(SPECIES_RULES.Tiefling.sizes, ['Mediano', 'Pequeño']);
  assert.deepEqual(SPECIES_RULES.Gnomo.sizes, ['Pequeño']);
  assert.deepEqual(SPECIES_RULES.Mediano.sizes, ['Pequeño']);
  for (const [species, rules] of Object.entries(SPECIES_RULES)) {
    assert.ok(Array.isArray(rules.sizes) && rules.sizes.length, `Falta tamaño para ${species}`);
  }
  assert.ok(app.includes("speciesRule.sizes||[]).length>1?selectField('Tamaño'"));
  assert.ok(app.includes("speciesSize:builder.speciesSize"));
});

test('la hoja muestra los datos de combate completos de todas las armas del manual', () => {
  const weaponSource = extract('const WEAPON_RULES={', 'function sheetWeaponCard');
  const weapons = new Function(`${weaponSource}; return WEAPON_RULES;`)();
  assert.equal(Object.keys(weapons).length, 38);
  for (const name of ['Daga', 'Espadón', 'Arco largo', 'Ballesta pesada', 'Cerbatana', 'Pistola']) {
    assert.ok(weapons[name], `Falta el arma ${name}`);
    assert.equal(weapons[name].length, 6);
  }
  assert.ok(app.includes("itemByName.get(n.toLocaleLowerCase('es'))?.type==='Arma'||Object.hasOwn(WEAPON_RULES,n)"));
  assert.ok(app.includes('MAESTRÍA'));
  assert.ok(app.includes('BONO PARA ATACAR'));
});

test('los espacios de conjuro siguen la progresión de las clases y se pueden marcar', () => {
  const slotSource = extract('function spellSlotCounts(', 'function spellSlotMarkup');
  const spellSlotCounts = new Function(`${slotSource}; return spellSlotCounts;`)();
  assert.deepEqual(spellSlotCounts({ characterClass: 'Mago', level: 1 }), [{ level: 1, count: 2, pact: false }]);
  assert.deepEqual(spellSlotCounts({ characterClass: 'Paladín', level: 2 }), [{ level: 1, count: 2, pact: false }]);
  assert.deepEqual(spellSlotCounts({ characterClass: 'Explorador', level: 1 }), []);
  assert.deepEqual(spellSlotCounts({ characterClass: 'Brujo', level: 5 }), [{ level: 3, count: 2, pact: true }]);
  assert.ok(app.includes('data-spell-slot='));
  assert.ok(app.includes('spellSlotsUsed'));
  assert.ok(app.includes('orderedSpellEntries'));
});

test('el modificador aumenta al cruzar cada umbral de puntuación', () => {
  const source = extract('function abilityMod(n){', 'function effectiveAbilityMod');
  const abilityMod = new Function(source + '; return abilityMod;')();
  assert.equal(abilityMod(15), 2);
  assert.equal(abilityMod(16), 3);
  assert.equal(abilityMod(17), 3);
  assert.equal(abilityMod(18), 4);
});

test('la hoja guarda automáticamente los cambios sin botón manual', () => {
  assert.ok(!app.includes('id="save-sheet-values"'));
  assert.ok(app.includes("addEventListener('input',event=>{\n if(event.target.closest('[data-sheet-edit]'))scheduleSheetAutosave(false);"));
  assert.ok(app.includes("document.querySelector('#character-sheet-content')?.addEventListener('change',event=>{"));
  assert.ok(app.includes("if(event.target.closest('[data-sheet-edit]'))scheduleSheetAutosave(true);"));
  assert.ok(app.includes('async function persistCharacterSheetEdits(characterId=activeCharacterId,edits=null,campaignId=htmlCreatorSceneContext.campaignId)'));
  assert.ok(app.includes('const snapshot=edits||snapshotCharacterSheetEdits();'));
  assert.ok(app.includes('const character=await CharacterStorageHTML.get(targetId);'));
  assert.ok(app.includes('await CharacterStorageHTML.save(character);'));
  assert.ok(app.includes('if(htmlCreatorSceneContext.campaignId===campaignId)await publishHtmlCharacters();'));
  assert.ok(app.includes('if(String(activeCharacterId)===String(targetId)&&htmlCreatorSceneContext.campaignId===campaignId)'));
  assert.ok(app.includes("status.textContent=adjustedFields.length?"));
  assert.ok(app.includes("'Guardado automáticamente.'"));
});

test('las seis puntuaciones de característica son la única fuente de sus bonificadores y habilidades derivadas', () => {
  assert.ok(app.includes("sheetInput('ability:'+n,score,'Puntuación de '+n)"));
  assert.ok(app.includes('data-ability-modifier'));
  assert.ok(!app.includes("sheetStepper('abilityMod:'+n"));
  assert.ok(!app.includes("sheetStepper('skillBonus:'+n"));
  assert.ok(app.includes('function effectiveAbilityMod(character,ability){return abilityMod(character?.abilities?.[ability]);}'));
  assert.ok(app.includes('function calculatedSkillBonus(character,skill,ability,prof,trained,expert){return effectiveAbilityMod(character,ability)'));
  assert.ok(app.includes('10+perceptionBonus'));
  assert.ok(app.includes('data-ability-save'));
  assert.ok(app.includes("data-save-proficient="));
  assert.ok(app.includes("data-skill-ability="));
  assert.ok(app.includes("addEventListener('input',event=>"));
  assert.ok(app.includes("input.dataset.sheetEdit.slice(8)"));
  assert.ok(app.includes("data-ability-modifier"));
  assert.ok(app.includes("row.dataset.skillProficient==='1'"));
  assert.ok(app.includes("sheetStat('Iniciativa',signed(dexterityModifier))"));
});

test('los cambios de valores conservan abierta la pestaña actual de la hoja', () => {
  assert.ok(app.includes("const preferredTab=root.querySelector('[data-sheet-tab].active')?.dataset.sheetTab||'actions'"));
  assert.ok(app.includes('renderCharacterSheetUnsafe(preferredTab)'));
});

test('el emblema de clase ya no tiene el círculo ni el anillo de selección', () => {
  const emblem = css.slice(css.indexOf('.builder-class-emblem-button{'), css.indexOf('.builder-class-information'));
  assert.ok(emblem.includes('border:0'));
  assert.ok(emblem.includes('border-radius:0'));
  assert.ok(emblem.includes('background:transparent'));
  assert.ok(!emblem.includes('border-radius:50%'));
  assert.ok(!emblem.includes('radial-gradient'));
});


test('las habilidades y bonificadores derivados no se pueden editar de forma independiente', () => {
  assert.ok(app.includes("sheetStepper('abilityMod:'+n")===false);
  assert.ok(app.includes("sheetStepper('skillBonus:'+n")===false);
  assert.ok(app.includes("if(key.startsWith('ability:')){"));
  assert.ok(app.includes('character.abilities[ability]=safeValue'));
  assert.ok(app.includes("character.sheet.initiative=effectiveAbilityMod(character,'Destreza')"));
  assert.ok(app.includes('character.sheet.maxHitPoints=Math.max(1,previousMax+(nextConstitution-previousConstitution)*level)'));
  assert.ok(app.includes('function calculatedSkillBonus(character,skill,ability,prof,trained,expert){return effectiveAbilityMod(character,ability)'));
  assert.ok(app.includes('data-ability-modifier'));
  assert.ok(app.includes('data-ability-save'));
});

test('la CA se calcula en tiempo real según armadura equipada, escudo y Destreza', () => {
  const source = extract('function calculateArmorClass(', 'function sheetArmorControls');
  const calculateArmorClass = new Function('effectiveAbilityMod', `${source}; return calculateArmorClass;`)((character, ability) => Math.floor((Number(character.abilities[ability] ?? 10) - 10) / 2));
  const character = { abilities: { Destreza: 16 } };
  assert.equal(calculateArmorClass(character, null, 99, false), 13);
  assert.equal(calculateArmorClass(character, 11, 99, false), 14);
  assert.equal(calculateArmorClass(character, 12, 2, false), 14);
  assert.equal(calculateArmorClass(character, 18, 0, true), 20);
  assert.equal(calculateArmorClass({ abilities: { Destreza: 8 } }, 18, 0, false), 18);
  assert.ok(app.includes('data-sheet-edit="equippedArmor"'));
  assert.ok(app.includes('data-sheet-edit="equippedShield"'));
  assert.ok(app.includes('data-sheet-derived="Clase de armadura"'));
  assert.ok(app.includes("if(key==='equippedArmor'){character.sheet.equippedArmor=edit.value;continue;}"));
  assert.ok(app.includes("if(key==='equippedShield'){character.sheet.equippedShield=edit.checked;continue;}"));
  assert.ok(app.includes("character.sheet.armorClass=characterArmorProfile(character,inventoryRows,itemByName).armorClass"));
  assert.ok(app.includes('data-sheet-edit="equippedArmorBase"'));
  assert.ok(app.includes('data-sheet-edit="shieldBonus"'));
  assert.ok(app.includes('data-sheet-edit="armorBonus"'));
  assert.ok(app.includes("if(ability==='Destreza')"));
});
