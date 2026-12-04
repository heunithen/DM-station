import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const toolsSource = await readFile(new URL('../src/workspace/workspace-tools.js', import.meta.url), 'utf8');
const monsters = JSON.parse(await readFile(new URL('../src/tools-data/monsters.json', import.meta.url), 'utf8'));
const start = toolsSource.indexOf('function parseMonsterCatalogEntry(');
const end = toolsSource.indexOf('function initBestiaryModule()', start);
assert.notEqual(start, -1, 'Debe existir el parser del catálogo del bestiario');
assert.notEqual(end, -1, 'El parser debe estar delimitado antes de iniciar el módulo');
const parserSource = toolsSource.slice(start, end);
const rules = {
  crValue: monster => String(monster.cr || '').trim().split(/\s+/)[0] || '',
  numericCr: cr => { const parts=String(cr||'0').split('/').map(Number); return parts.length===2?parts[0]/parts[1]:Number(parts[0]); },
  monsterXp: monster => {
    const raw=String(monster.cr||'');
    const explicit=raw.match(/XP\s*([\d,]+)/i)?.[1]||raw.match(/([\d,]+)\s*XP/i)?.[1];
    const cr=String(monster.cr||'').trim().split(/\s+/)[0];
    const xp={'0':10,'1/8':25,'1/4':50,'1/2':100,'1':200,'2':450,'3':700,'4':1100,'5':1800,'6':2300,'7':2900,'8':3900,'9':5000,'10':5900,'11':7200,'12':8400,'13':10000,'14':11500,'15':13000,'16':15000,'17':18000,'18':20000,'19':22000,'20':25000,'21':33000,'22':41000,'23':50000,'24':62000,'25':75000,'26':90000,'27':105000,'28':120000,'29':135000,'30':155000};
    return explicit?Number(explicit.replace(/,/g,'')):(xp[cr]||0);
  }
};
const parseMonsterCatalogEntry = new Function('R', parserSource + '\nreturn parseMonsterCatalogEntry;')(rules);

test('el catálogo completo genera tamaño, tipo y grupo utilizables en los filtros', () => {
  assert.equal(monsters.length, 503);
  const parsed=monsters.map(monster=>parseMonsterCatalogEntry(monster,rules));
  assert.ok(parsed.every(item=>item.size&&item.type), 'Todas las criaturas deben tener tamaño y tipo');
  assert.ok(parsed.every(item=>item.group), 'El filtro de grupo no debe quedar vacío');
  assert.ok(new Set(parsed.map(item=>item.size)).size>=5, 'Debe haber variedad de tamaños');
  assert.ok(new Set(parsed.map(item=>item.type)).size>=8, 'Debe haber variedad de tipos');
  assert.ok(parsed.every(item=>item.monster.name), 'Todas las fichas deben conservar su nombre');
});

test('el tamaño y el tipo se leen aunque la ficha comience con el nombre de la criatura', () => {
  const aberrant=parseMonsterCatalogEntry(monsters.find(item=>item.name==='Aberrant Cultist'),rules);
  assert.equal(aberrant.size,'Medium or Small');
  assert.equal(aberrant.type,'Humanoid');
  assert.equal(aberrant.group,'Humanoid');
  const dragon=parseMonsterCatalogEntry(monsters.find(item=>item.name==='Adult Black Dragon'),rules);
  assert.equal(dragon.size,'Huge');
  assert.equal(dragon.type,'Dragon (Chromatic)');
});

test('las tres criaturas antes excluidas tienen VD y PX válidos en el catálogo principal', () => {
  const names=['Arch-hag','Centaur Warden','Violet Fungus Necrohulk'];
  const repaired=names.map(name=>monsters.find(item=>item.name===name));
  assert.ok(repaired.every(Boolean));
  assert.deepEqual(repaired.map(item=>rules.crValue(item)),['21','7','7']);
  assert.deepEqual(repaired.map(item=>rules.monsterXp(item)),[33000,2900,2900]);
  const parsed=repaired.map(item=>parseMonsterCatalogEntry(item,rules));
  assert.deepEqual(parsed.map(item=>item.cr),['21','7','7']);
  assert.deepEqual(parsed.map(item=>item.xp),[33000,2900,2900]);
  assert.ok(monsters.every(item=>String(item.cr||'').trim()),'El catálogo no debe conservar VD vacíos.');
});

test('el bestiario solo ofrece nombre, VD, tamaño y tipo de criatura', () => {
  assert.match(toolsSource,/const ids=\['bestiarySearch','bestiaryCr','bestiarySize','bestiaryType'\]/);
  assert.equal(toolsSource.includes("fill('bestiaryGroup'"),false);
  assert.equal(toolsSource.includes("val('bestiaryGroup')"),false);
  assert.match(toolsSource,/Error al cargar las criaturas:/);
  assert.match(toolsSource,/Escribe un nombre o aplica un filtro/);
});

test('description is optional when every monster has a renderable statBlock', () => {
  assert.ok(monsters.every(item => typeof item.statBlock === 'string' && item.statBlock.trim()));
  assert.match(toolsSource, /x\.monster\.description\?'<p>'\+esc\(x\.monster\.description\)/);
  assert.match(toolsSource, /formatMonsterStatBlock\(x\.monster\.statBlock\|\|'No stat block available\.'/);
});
