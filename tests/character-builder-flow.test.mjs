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
  assert.match(validation, /const validSpecies=speciesChosen&&SPECIES\\.includes\\(builder\\.species\\)/);
  assert.match(validation, /if\\(validSpecies\\)\\{/);
  assert.doesNotMatch(validation, /if\\(!validSpecies\\)\\s*return/);
});

test('la falta de especie no interrumpe la validación del trasfondo', () => {
  const validation = section('function validateBuilder()', 'function validFeatChoices');
  assert.match(validation, /if\\(!validSpecies\\)errors\\.push/);
  assert.match(validation, /if\\(!Object\\.hasOwn\\(BACKGROUNDS,builder\\.background\\)\\|\\|!CLASSES\\.includes\\(builder\\.className\\)\\)return/);
  assert.doesNotMatch(validation, /if\\(!validSpecies\\)\\s*return/);
});

test('clase, especie y trasfondo se aplican al hacer clic, sin estado pendiente', () => {
  assert.doesNotMatch(app, /classPending|speciesPending|backgroundPending|Pendiente: confirma con Siguiente/);
  assert.match(app, /data-choose-class[^;]*chooseBuilderClass\\(CLASSES\\[classSlideIndex\\]\\)/);
  assert.match(app, /data-choose-species[^;]*chooseBuilderSpecies\\(SPECIES\\[speciesSlideIndex\\]\\)/);
  assert.match(app, /data-choose-background[^;]*chooseBuilderBackground\\(Object\\.keys\\(BACKGROUNDS\\)\\[backgroundSlideIndex\\]\\)/);
});

test('al elegir especie o trasfondo aparecen inmediatamente sus opciones dependientes', () => {
  const species = section('function chooseBuilderSpecies(value)', 'function chooseBuilderClass(next)');
  assert.match(species, /builder\\.species=value;speciesChosen=true;speciesSetup=true/);
  const background = section('function chooseBuilderBackground(value)', 'function builderWizardNext()');
  assert.match(background, /builder\\.background=value;backgroundChosen=true;backgroundSetup=true/);
  assert.match(app, /if\\(pick\\)pick\\.hidden=false;if\\(choices\\)choices\\.hidden=!backgroundSetup/);
  assert.match(app, /if\\(pick\\)pick\\.hidden=false;if\\(choices\\)choices\\.hidden=!speciesSetup/);
});

test('Siguiente solo valida el paso actual y avanza', () => {
  const next = section('function builderWizardNext()', 'function renderBuilder()');
  assert.match(next, /validateBuilder\\(\\)\\.errors\\.filter/);
  assert.doesNotMatch(next, /Pending|confirmar|preparada|classChosen=false|speciesChosen=false|backgroundChosen=false/);
  assert.match(next, /builderStep=Math\\.min\\(11,builderStep\\+1\\)/);
});

test('cambiar de trasfondo limpia elecciones dependientes y conserva las de una selección idéntica', () => {
  const background = section('function chooseBuilderBackground(value)', 'function builderWizardNext()');
  assert.match(background, /const changed=builder\\.background!==value;\\s*if\\(changed\\)/);
  assert.match(background, /builder\\.backgroundToolChoice=/);
  assert.match(background, /builder\\.backgroundFeatChoices=\\[\\]/);
  assert.match(background, /builder\\.classSkills=\\[\\]/);
});

test('cambiar de especie invalida las elecciones dependientes', () => {
  const species = section('function chooseBuilderSpecies(value)', 'function chooseBuilderClass(next)');
  assert.match(species, /const changed=builder\\.species!==value;\\s*if\\(changed\\)/);
  assert.match(species, /builder\\.speciesFeatChoices=\\[\\]/);
  assert.match(species, /builder\\.classSkills=\\[\\]/);
  assert.match(species, /builder\\.classToolsChoices=\\[\\]/);
});

test('cambiar de clase actualiza la clase y limpia sus elecciones anteriores', () => {
  const cls = section('function chooseBuilderClass(next)', 'function chooseBuilderBackground(value)');
  assert.match(cls, /builder\\.className=next/);
  assert.match(cls, /builder\\.classSkills=\\[\\]/);
  assert.match(cls, /builder\\.classCantrips=\\[\\]/);
  assert.match(cls, /classChosen=true/);
});

test('los errores de especie regresan al paso de especie y no al trasfondo', () => {
  const mapping = section('function builderStepForError(error)', 'function builderStepSections()');
  assert.ok(mapping.indexOf('if(/especie|humano|elfo|linaje|dote adicional/') < mapping.indexOf('if(/trasfondo|dote del trasfondo|'));
});
