import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('async function renderCharacterSheetUnsafe');
const end = source.indexOf('\nasync function renderCharacterSheet()', start);
const sheet = source.slice(start, end);

test('class progression separates class features from subclass alternatives', () => {
  assert.ok(sheet.includes('<th>Rasgos de clase</th><th>Opciones de subclase</th>'));
  assert.ok(sheet.includes('classFeatureCatalog.filter(f=>Number(f.level)===l)'));
  assert.ok(sheet.includes('subclassRows.filter(f=>Number(f.level)===l)'));
  assert.ok(sheet.includes('const subclassGroups=new Map()'));
  assert.ok(sheet.includes("const name=f.subclassName||'Subclase'"));
  assert.ok(sheet.includes('name+\': \'+names.join'));
  assert.ok(sheet.includes('Los rasgos de subclase son opciones alternativas'));
  assert.ok(!sheet.includes('const names=featureOptions.filter(f=>Number(f.level)===l)'));
});
