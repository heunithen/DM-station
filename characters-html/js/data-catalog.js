const DATA_ROOT = './data';
const DATA_FILES = {
  items: DATA_ROOT + '/equipmentCatalog.json',
  spells: DATA_ROOT + '/spells.json',
  monsters: DATA_ROOT + '/monsters.json',
  classes: DATA_ROOT + '/classFeatures.json',
  subclasses: DATA_ROOT + '/subclassProgression.json'
};
const cache = new Map();
export async function loadCatalog(type) {
  if (!DATA_FILES[type]) throw new Error('Catálogo desconocido: ' + type);
  if (!cache.has(type)) {
    const response = await fetch(DATA_FILES[type]);
    if (!response.ok) throw new Error('No se pudo cargar ' + type + ' (' + response.status + ').');
    const raw = await response.json();
    let rows = raw;
    if (type === 'classes') {
      rows = Object.entries(raw.classes || {}).flatMap(([className, features]) =>
        (Array.isArray(features) ? features : []).map(feature => ({...feature, className}))
      );
    }
    if (type === 'subclasses') {
      rows = Object.entries(raw.classes || {}).flatMap(([className, subclasses]) =>
        Object.entries(subclasses || {}).flatMap(([subclassName, data]) =>
          (Array.isArray(data.features) ? data.features : []).map(feature => ({...feature, className, subclassName}))
        )
      );
    }
    if (!Array.isArray(rows)) throw new Error('El formato del catálogo ' + type + ' no es válido.');
    cache.set(type, rows);
  }
  return cache.get(type);
}
export function catalogName(item) {
  return item?.name || item?.title || item?.class || item?.className || 'Entrada sin nombre';
}
export function catalogDescription(item) {
  return item?.description || item?.features || item?.feature || item?.summary || item?.statBlock || '';
}
