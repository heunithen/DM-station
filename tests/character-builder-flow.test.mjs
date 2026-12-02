import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');

function section(start, end) {
  const from = app.indexOf(start);
  assert.notEqual(from, -1, `No se encontró ${start}`);
  const to = app.indexOf(end, from);
  assert.notEqual(to, -1, `No se encontró el final de ${start}`);
  return app.slice(from, to);
}

test('el asistente sigue el orden del Manual del Jugador 2024', () => {
  assert.ok(app.includes("const BUILDER_STEPS=['Retrato','Clase y competencias','Trasfondo','Especie','Idiomas','Características','Aumentos y alineamiento'"));
  assert.ok(app.includes("selectField('Alineamiento','alignment'"));
});

test('la validación humana requiere una especie válida ya seleccionada', () => {
  const validation = section('function validateBuilder()', 'function validFeatChoices');
  assert.ok(validation.includes('const validSpecies=speciesChosen&&SPECIES.includes(builder.species)'));
  assert.ok(validation.includes('if(validSpecies){'));
  assert.ok(!validation.includes('if(!validSpecies)return'));
});

test('la falta de especie no interrumpe la validación del trasfondo', () => {
  const validation = section('function validateBuilder()', 'function validFeatChoices');
  assert.ok(validation.includes("if(!validSpecies)errors.push('Confirma una especie válida"));
  assert.ok(validation.includes('if(!Object.hasOwn(BACKGROUNDS,builder.background)||!CLASSES.includes(builder.className))return'));
  assert.ok(!validation.includes('if(!validSpecies)return'));
});

test('clase, especie y trasfondo se aplican al hacer clic, sin estado pendiente', () => {
  assert.ok(!app.includes('classPending'));
  assert.ok(!app.includes('speciesPending'));
  assert.ok(!app.includes('backgroundPending'));
  assert.ok(!app.includes('Pendiente: confirma con Siguiente'));
  assert.ok(app.includes("chooseBuilderClass(CLASSES[classSlideIndex])"));
  assert.ok(app.includes("chooseBuilderSpecies(SPECIES[speciesSlideIndex])"));
  assert.ok(app.includes("chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex])"));
});

test('mover el selector aplica inmediatamente clase, especie y trasfondo sin botón de confirmación', () => {
  assert.ok(app.includes("querySelector('[data-class-prev]')?.addEventListener('click',()=>{classSlideIndex="));
  assert.ok(app.includes("chooseBuilderClass(CLASSES[classSlideIndex]);message.textContent"));
  assert.ok(!app.includes('Seleccionar esta clase'));
  assert.ok(!app.includes('builder-class-select-action'));
  assert.ok(!app.includes('Seleccionar esta especie'));
  assert.ok(!app.includes('Seleccionar este trasfondo'));
  assert.ok(!app.includes('builder-species-select-action'));
  assert.ok(!app.includes('builder-background-select-action'));
  assert.ok(app.includes("querySelector('[data-species-next]')?.addEventListener('click',()=>{speciesSlideIndex="));
  assert.ok(app.includes("chooseBuilderSpecies(SPECIES[speciesSlideIndex]);message.textContent"));
  assert.ok(app.includes("querySelector('[data-background-next]')?.addEventListener('click',()=>{backgroundSlideIndex="));
  assert.ok(app.includes("chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);message.textContent"));
});
 
test('al elegir especie o trasfondo aparecen inmediatamente sus opciones dependientes', () => {
  const species = section('function chooseBuilderSpecies(value)', 'function chooseBuilderClass(next)');
  assert.ok(species.includes('builder.species=value;speciesChosen=true;speciesSetup=true'));
  const background = section('function chooseBuilderBackground(value)', 'function builderWizardNext()');
  assert.ok(background.includes('builder.background=value;backgroundChosen=true;backgroundSetup=true'));
  assert.ok(app.includes('if(pick)pick.hidden=false;if(choices)choices.hidden=!backgroundSetup'));
  assert.ok(app.includes('if(pick)pick.hidden=false;if(choices)choices.hidden=!speciesSetup'));
});

test('Siguiente solo valida el paso actual y avanza', () => {
  const next = section('function builderWizardNext()', 'function renderBuilder()');
  assert.ok(next.includes('validateBuilder().errors.filter'));
  assert.ok(!next.includes('Pending'));
  assert.ok(!next.includes('confirmar'));
  assert.ok(next.includes('builderStep=Math.min(11,builderStep+1)'));
});

test('cambiar de trasfondo limpia elecciones dependientes y conserva las de una selección idéntica', () => {
  const background = section('function chooseBuilderBackground(value)', 'function builderWizardNext()');
  assert.ok(background.includes('const changed=builder.background!==value;'));
  assert.ok(background.includes('if(changed){'));
  assert.ok(background.includes('builder.backgroundToolChoice='));
  assert.ok(background.includes('builder.backgroundFeatChoices=[]'));
  assert.ok(background.includes('builder.classSkills=[]'));
});

test('cambiar de especie invalida las elecciones dependientes', () => {
  const species = section('function chooseBuilderSpecies(value)', 'function chooseBuilderClass(next)');
  assert.ok(species.includes('const changed=builder.species!==value;'));
  assert.ok(species.includes('if(changed){'));
  assert.ok(species.includes('builder.speciesFeatChoices=[]'));
  assert.ok(species.includes('builder.classSkills=[]'));
  assert.ok(species.includes('builder.classToolsChoices=[]'));
});

test('cambiar de clase actualiza la clase y limpia sus elecciones anteriores', () => {
  const cls = section('function chooseBuilderClass(next)', 'function chooseBuilderBackground(value)');
  assert.ok(cls.includes('builder.className=next'));
  assert.ok(cls.includes('builder.classSkills=[]'));
  assert.ok(cls.includes('builder.classCantrips=[]'));
  assert.ok(cls.includes('classChosen=true'));
});

test('volver a un paso no oculta las opciones ya seleccionadas', () => {
  const navigation = section('function renderBuilderNavigation()', 'function setBuilderStepVisibility()');
  assert.ok(!navigation.includes('backgroundSetup=false'));
  assert.ok(!navigation.includes('speciesSetup=false'));
  const back = section("actions.querySelector('[data-wizard-back]')", "actions.querySelector('[data-wizard-next]')");
  assert.ok(!back.includes('backgroundSetup=false'));
  assert.ok(!back.includes('speciesSetup=false'));
});

test('los errores de especie regresan al paso de especie y no al trasfondo', () => {
  const mapping = section('function builderStepForError(error)', 'function builderStepSections()');
  assert.ok(mapping.indexOf('if(/especie|humano|elfo|linaje|dote adicional/') < mapping.indexOf('if(/trasfondo|dote del trasfondo|'));
});
