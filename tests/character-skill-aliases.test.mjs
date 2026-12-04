import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');
const helper = source.match(/function normalizeSkillName\(value\)\{[\s\S]*?\}/)?.[0];
if (!helper) throw new Error('normalizeSkillName helper not found');
const normalizeSkillName = vm.runInNewContext('(' + helper + ')');

test('the 18 D&D skills normalize consistently across creator and mini sheet labels', () => {
  const skills = [
    ['Acrobacias','Acrobacias'],['Trato con Animales','Trato con animales'],
    ['Arcanos','Conocimiento arcano'],['Atletismo','Atletismo'],['Engaño','Engaño'],
    ['Historia','Historia'],['Perspicacia','Perspicacia'],['Intimidación','Intimidación'],
    ['Investigación','Investigación'],['Medicina','Medicina'],['Naturaleza','Naturaleza'],
    ['Percepción','Percepción'],['Interpretación','Interpretación'],['Persuasión','Persuasión'],
    ['Religión','Religión'],['Juego de Manos','Juego de manos'],['Sigilo','Sigilo'],
    ['Supervivencia','Supervivencia']
  ];
  for (const [creatorLabel, miniLabel] of skills) {
    assert.equal(normalizeSkillName(creatorLabel), normalizeSkillName(miniLabel), creatorLabel);
  }
});
