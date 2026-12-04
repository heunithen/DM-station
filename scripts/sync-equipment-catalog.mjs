import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'src/characters/data/items.json');
const enrichedPath = path.join(root, 'characters-html/data/equipmentCatalog.json');
const source = JSON.parse(await readFile(sourcePath, 'utf8'));
const enriched = JSON.parse(await readFile(enrichedPath, 'utf8'));
const commonFields = ['name', 'type', 'price', 'weight', 'source', 'description'];
const enrichedFields = ['rarity', 'priceCopper', 'priceLabel', 'magical', 'armorBase', 'armorMaxDex'];

function indexByName(rows, label) {
  const index = new Map();
  for (const row of rows) {
    if (!row || typeof row.name !== 'string' || !row.name.trim()) {
      throw new Error(label + ' contiene un objeto sin nombre válido.');
    }
    if (index.has(row.name)) throw new Error(label + ' contiene un nombre duplicado: ' + row.name);
    index.set(row.name, row);
  }
  return index;
}

const sourceByName = indexByName(source, 'src/characters/data/items.json');
const enrichedByName = indexByName(enriched, 'characters-html/data/equipmentCatalog.json');
const missing = [...sourceByName.keys()].filter(name => !enrichedByName.has(name));
const extra = [...enrichedByName.keys()].filter(name => !sourceByName.has(name));
if (missing.length || extra.length) {
  throw new Error('Los catálogos no contienen los mismos objetos. Faltan en el enriquecido: ' + missing.join(', ') + '. Sobran en el enriquecido: ' + extra.join(', '));
}

const synced = source.map(item => {
  const current = enrichedByName.get(item.name);
  const extraData = {};
  for (const field of enrichedFields) {
    if (!(field in current)) throw new Error('Falta el campo enriquecido "' + field + '" en ' + item.name + '.');
    extraData[field] = current[field];
  }
  return {
    name: item.name,
    type: item.type,
    price: item.price,
    weight: item.weight,
    source: item.source,
    ...extraData,
    description: item.description
  };
});

const differences = [];
for (let i = 0; i < synced.length; i++) {
  for (const field of commonFields) {
    if ((synced[i][field] ?? null) !== (enrichedByName.get(synced[i].name)[field] ?? null)) {
      differences.push(synced[i].name + ' · ' + field);
    }
  }
}
if (process.argv.includes('--sync')) {
  await writeFile(enrichedPath, JSON.stringify(synced, null, 2) + '\n');
  process.stdout.write('Catálogo enriquecido sincronizado con ' + source.length + ' objetos; se conservaron los campos exclusivos.\n');
} else if (differences.length) {
  throw new Error('Hay campos comunes desincronizados: ' + differences.slice(0, 30).join('; ') + (differences.length > 30 ? '…' : '') + '. Ejecuta npm run sync:equipment-catalog para sincronizar.');
} else {
  process.stdout.write('Catálogos de equipo coherentes: ' + source.length + ' objetos, campos comunes sincronizados y campos enriquecidos conservados.\n');
}
