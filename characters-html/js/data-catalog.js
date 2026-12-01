const DATA_FILES = {
  items: './data/items.json',
  spells: './data/spells.json',
  monsters: './data/monsters.json',
  classes: './data/classFeatures.json'
};
const cache = new Map();
export async function loadCatalog(type) {
  if (!DATA_FILES[type]) throw new Error('Catálogo desconocido: ' + type);
  if (!cache.has(type)) {
    const response = await fetch(DATA_FILES[type]);
    if (!response.ok) throw new Error('No se pudo cargar ' + type + ' (' + response.status + ').');
    cache.set(type, response.json());
  }
  return cache.get(type);
}
export function catalogName(item) {
  return item?.name || item?.title || item?.class || item?.className || 'Entrada sin nombre';
}
export function catalogDescription(item) {
  return item?.description || item?.features || item?.feature || item?.summary || '';
}
