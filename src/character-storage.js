const DB_NAME = 'dm-station-characters';
const DB_VERSION = 1;
const STORE_NAME = 'characters';

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo acceder al almacenamiento local.'));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Falló la operación de almacenamiento.'));
    transaction.onabort = () => reject(transaction.error || new Error('La operación de almacenamiento fue cancelada.'));
  });
}

function openDatabase() {
  if (!('indexedDB' in globalThis)) {
    return Promise.reject(new Error('Este navegador no permite almacenamiento local IndexedDB.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
        store.createIndex('name', 'name');
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error || new Error('No se pudo abrir la biblioteca de personajes.'));
    request.onblocked = () => reject(new Error('Cierra otras pestañas de DM Station para actualizar la biblioteca.'));
  });
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ||
    'character-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export const CharacterStorage = Object.freeze({
  async list({ sceneId, campaignId } = {}) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const done = transactionDone(tx);
      const result = await requestResult(tx.objectStore(STORE_NAME).getAll());
      await done;
      return result.filter(character => (sceneId == null || character.sceneId === sceneId) && (campaignId == null || character.campaignId === campaignId)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } finally {
      db.close();
    }
  },

  async get(id) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const done = transactionDone(tx);
      const result = await requestResult(tx.objectStore(STORE_NAME).get(id));
      await done;
      return result || null;
    } finally {
      db.close();
    }
  },

  async save(character) {
    if (!character || typeof character !== 'object') {
      throw new TypeError('Los datos del personaje no son válidos.');
    }
    const db = await openDatabase();
    try {
      const id = character.id || makeId();
      const readTx = db.transaction(STORE_NAME, 'readonly');
      const readDone = transactionDone(readTx);
      const previous = await requestResult(readTx.objectStore(STORE_NAME).get(id));
      await readDone;
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const done = transactionDone(tx);
      const now = Date.now();
      const record = {
        ...character,
        id,
        name: String(character.name || 'Personaje sin nombre').trim(),
        createdAt: previous?.createdAt || character.createdAt || now,
        updatedAt: now
      };
      tx.objectStore(STORE_NAME).put(record);
      await done;
      return record;
    } finally {
      db.close();
    }
  },

  async remove(id) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const done = transactionDone(tx);
      tx.objectStore(STORE_NAME).delete(id);
      await done;
      return true;
    } finally {
      db.close();
    }
  }
});

  async removeByScene(sceneId, campaignId) {
    if (!sceneId) return 0;
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const done = transactionDone(tx);
      const store = tx.objectStore(STORE_NAME);
      const records = await requestResult(store.getAll());
      let removed = 0;
      for (const record of records) {
        if (record.sceneId === sceneId && (campaignId == null || record.campaignId === campaignId)) {
          store.delete(record.id);
          removed++;
        }
      }
      await done;
      return removed;
    } finally {
      db.close();
    }
  }
