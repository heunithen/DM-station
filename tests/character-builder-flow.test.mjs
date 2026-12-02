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

test('la validación humana requiere una especie confirmada', () => {
  assert.match(app, /const validSpecies=speciesChosen&&SPECIES\.includes\(builder\.species\)/);
  assert.match(app, /if\(validSpecies\)\{/);
  assert.doesNotMatch(section('function validateBuilder()', 'function validFeatChoices'), /if\(!validClass\|\|!validBackground\|\|\(builderStep>=1&&!validSpecies\)\)/);
});

test('la falta de especie no interrumpe la validación del trasfondo', () => {
  const validation = section('function validateBuilder()', 'function validFeatChoices');
  assert.match(validation, /if\(!validSpecies\)errors\.push\('Confirma una especie válida/);
  assert.match(validation, /if\(!Object\.hasOwn\(BACKGROUNDS,builder\.background\)\|\|!CLASSES\.includes\(builder\.className\)\)return/);
  assert.doesNotMatch(validation, /if\(!validSpecies\)\s*return/);
});

test('trasfondo, especie y clase solo se confirman al avanzar', () => {
  assert.match(app, /data-choose-background[^\n]*backgroundPending=true/);
  assert.match(app, /data-choose-species[^\n]*speciesPending=true/);
  assert.match(app, /data-choose-class[^\n]*classPending=true/);
  const next = section('function builderWizardNext()', 'function renderBuilder()');
  assert.match(next, /if\(builderStep===1&&\(!classChosen/);
  assert.match(next, /if\(builderStep===2&&!backgroundSetup\)/);
  assert.match(next, /if\(builderStep===3&&!speciesSetup\)/);
});

test('cambiar de trasfondo limpia las elecciones que dependen de él, pero volver al mismo no las borra', () => {
  const background = section('function chooseBuilderBackground(value)', 'function builderWizardNext()');
  assert.match(background, /const changed=builder\.background!==value;\s*if\(changed\)/);
  assert.match(background, /builder\.backgroundToolChoice=/);
  assert.match(background, /builder\.backgroundFeatChoices=\[\]/);
  assert.match(background, /builder\.speciesSkill=''/);
  assert.match(background, /builder\.classSkills=\[\]/);
});

test('cambiar de especie invalida las elecciones de clase dependientes', () => {
  const species = section('function chooseBuilderSpecies(value)', 'function chooseBuilderClass(next)');
  assert.match(species, /const changed=builder\.species!==value;\s*if\(changed\)/);
  assert.match(species, /builder\.speciesSkill=''/);
  assert.match(species, /builder\.speciesFeatChoices=\[\]/);
  assert.match(species, /builder\.classSkills=\[\]/);
  assert.match(species, /builder\.classToolsChoices=\[\]/);
});

test('los errores de especie regresan al paso de especie y no al trasfondo', () => {
  const mapping = section('function builderStepForError(error)', 'function builderStepSections()');
  assert.ok(mapping.indexOf('if(/especie|humano|elfo|linaje|dote adicional/') < mapping.indexOf('if(/trasfondo|dote del trasfondo|'));
});
