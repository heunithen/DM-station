const DB_NAME = 'dm-station-characters-html-preview';
const DB_VERSION = 1;
const STORE = 'characters';

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo acceder a la biblioteca experimental.'));
  });
}
function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error('Falló el guardado del personaje.'));
    tx.onabort = () => reject(tx.error || new Error('El guardado fue cancelado.'));
  });
}
function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('Este navegador no admite IndexedDB.'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
        store.createIndex('name', 'name');
      }
    };
    request.onsuccess = () => { const db = request.result; db.onversionchange = () => db.close(); resolve(db); };
    request.onerror = () => reject(request.error || new Error('No se pudo abrir la biblioteca experimental.'));
  });
}
function makeId() {
  return globalThis.crypto?.randomUUID?.() || 'html-preview-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}
export const CharacterStorageHTML = Object.freeze({
  async list() {
    const db = await openDatabase();
    try { const tx = db.transaction(STORE, 'readonly'), done = transactionDone(tx); const rows = await requestResult(tx.objectStore(STORE).getAll()); await done; return rows.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)); }
    finally { db.close(); }
  },
  async save(character) {
    if (!character || typeof character !== 'object') throw new TypeError('El personaje no es válido.');
    const db = await openDatabase();
    try {
      const id = character.id || makeId();
      const read = db.transaction(STORE, 'readonly'), readDone = transactionDone(read);
      const previous = await requestResult(read.objectStore(STORE).get(id)); await readDone;
      const tx = db.transaction(STORE, 'readwrite'), done = transactionDone(tx), now = Date.now();
      const record = {...character,id,name:String(character.name||'Personaje sin nombre').trim(),createdAt:previous?.createdAt||character.createdAt||now,updatedAt:now};
      tx.objectStore(STORE).put(record); await done; return record;
    } finally { db.close(); }
  },
  async remove(id) {
    const db = await openDatabase();
    try { const tx = db.transaction(STORE,'readwrite'), done=transactionDone(tx); tx.objectStore(STORE).delete(id); await done; return true; }
    finally { db.close(); }
  }
});
