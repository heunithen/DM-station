// Resolver los catálogos respecto de este módulo, no de la URL del documento.
// Así funciona tanto en la página independiente como dentro del iframe de DM Station.
const DATA_ROOT = new URL('../data/', import.meta.url);
const DATA_FILES = {
  items: new URL('equipmentCatalog.json', DATA_ROOT),
  spells: new URL('spells.json', DATA_ROOT),
  monsters: new URL('monsters.json', DATA_ROOT),
  classes: new URL('classFeatures.json', DATA_ROOT),
  subclasses: new URL('subclassProgression.json', DATA_ROOT)
};
const cache = new Map();
export async function loadCatalog(type) {
  if (!DATA_FILES[type]) throw new Error('Catálogo desconocido: ' + type);
  if (!cache.has(type)) {
    let response = await fetch(DATA_FILES[type]);
    // Compatibilidad: si el catálogo enriquecido de equipo no está disponible
    // en Pages, usar el catálogo base que también se publica desde characters/src.
    if (!response.ok && type === 'items') {
      response = await fetch(new URL('items.json', DATA_ROOT));
    }
    if (!response.ok) throw new Error('No se pudo cargar ' + type + ' (' + response.status + '): ' + response.url);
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
