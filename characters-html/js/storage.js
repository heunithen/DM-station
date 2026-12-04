const DB_NAME = 'dm-station-characters-html-preview';
const DB_VERSION = 3;
const UNASSIGNED_CAMPAIGN_KEY = '__dmstation_unassigned__';
const STORE = 'characters';

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo acceder a la biblioteca local.'));
  });
}

function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error('Falló el guardado del personaje.'));
    tx.onabort = () => reject(tx.error || new Error('El guardado fue cancelado.'));
  });
}

let characterDatabasePromise = null;
function openDatabase() {
  if (characterDatabasePromise) return characterDatabasePromise;
  let openingPromise;
  openingPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('Este navegador no admite IndexedDB.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    let settled = false;
    request.onupgradeneeded = () => {
      const db = request.result;
      const tx = request.transaction;
      let store;
      if (!db.objectStoreNames.contains(STORE)) {
        store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
        store.createIndex('name', 'name');
      } else {
        store = tx.objectStore(STORE);
      }
      if (!store.indexNames.contains('updatedAt')) store.createIndex('updatedAt', 'updatedAt');
      if (!store.indexNames.contains('name')) store.createIndex('name', 'name');
      if (!store.indexNames.contains('campaignId')) store.createIndex('campaignId', 'campaignId');
      if (!store.indexNames.contains('campaignKey')) store.createIndex('campaignKey', 'campaignKey');
      const migration = store.openCursor();
      migration.onsuccess = () => {
        const cursor = migration.result;
        if (!cursor) return;
        const record = cursor.value;
        if (record.campaignId == null) {
          record.campaignId = null;
          record.campaignKey = UNASSIGNED_CAMPAIGN_KEY;
        } else {
          record.campaignKey = String(record.campaignId);
        }
        cursor.update(record);
        cursor.continue();
      };
    };
    request.onsuccess = () => {
      const db = request.result;
      if (settled) { db.close(); return; }
      settled = true;
      db.onversionchange = () => {
        db.close();
        if (characterDatabasePromise === openingPromise) characterDatabasePromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      if (characterDatabasePromise === openingPromise) characterDatabasePromise = null;
      reject(request.error || new Error('No se pudo abrir la biblioteca local.'));
    };
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      if (characterDatabasePromise === openingPromise) characterDatabasePromise = null;
      reject(new Error('La biblioteca de personajes está bloqueada por otra pestaña. Cierra la otra pestaña de DM Station y vuelve a intentarlo.'));
    };
  });
  characterDatabasePromise = openingPromise;
  return openingPromise;
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || 'character-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

function sortCharacters(rows) {
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function filterCharactersForCampaign(rows, { campaignId, includeUnassigned = false } = {}) {
  const source = Array.isArray(rows) ? rows : [];
  if (campaignId === undefined) return sortCharacters([...source]);
  const belongsToCampaign = row => campaignId == null
    ? row.campaignId == null
    : row.campaignId === campaignId;
  return sortCharacters(source.filter(row =>
    belongsToCampaign(row) || (includeUnassigned && row.campaignId == null)
  ));
}

export const CharacterStorageHTML = Object.freeze({
  async list({ campaignId, includeUnassigned = false } = {}) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE, 'readonly');
      const done = transactionDone(tx);
      const store = tx.objectStore(STORE);
      const canUseCampaignIndex = campaignId !== undefined && store.indexNames?.contains?.('campaignKey');
      let rows;
      if (canUseCampaignIndex) {
        const keys = campaignId == null ? [UNASSIGNED_CAMPAIGN_KEY] : includeUnassigned ? [String(campaignId), UNASSIGNED_CAMPAIGN_KEY] : [String(campaignId)];
        const results = await Promise.all(keys.map(key => requestResult(store.index('campaignKey').getAll(key))));
        rows = results.flat();
      } else {
        rows = await requestResult(store.getAll());
      }
      await done;
      return filterCharactersForCampaign(rows, { campaignId, includeUnassigned });
    } finally {
    }
  },

  async get(id) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE, 'readonly');
      const done = transactionDone(tx);
      const row = await requestResult(tx.objectStore(STORE).get(id));
      await done;
      return row || null;
    } finally {

    }
  },

  async save(character) {
    if (!character || typeof character !== 'object') throw new TypeError('El personaje no es válido.');
    const db = await openDatabase();
    try {
      const id = character.id || makeId();
      const read = db.transaction(STORE, 'readonly');
      const readDone = transactionDone(read);
      const previous = await requestResult(read.objectStore(STORE).get(id));
      await readDone;
      const tx = db.transaction(STORE, 'readwrite');
      const done = transactionDone(tx);
      const now = Date.now();
      const record = {
        ...character,
        campaignId: character.campaignId ?? null,
        campaignKey: character.campaignId == null ? UNASSIGNED_CAMPAIGN_KEY : String(character.campaignId),
        id,
        name: String(character.name || 'Personaje sin nombre').trim(),
        createdAt: previous?.createdAt || character.createdAt || now,
        updatedAt: now
      };
      tx.objectStore(STORE).put(record);
      await done;
      return record;
    } finally {

    }
  },

  async assignToCampaign(id, campaignId) {
    if (!campaignId) throw new TypeError('Selecciona una campaña válida.');
    const character = await this.get(id);
    if (!character) throw new Error('No se encontró el personaje que quieres asignar.');
    return this.save({ ...character, campaignId });
  },

  async remove(id) {
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE, 'readwrite');
      const done = transactionDone(tx);
      tx.objectStore(STORE).delete(id);
      await done;
      return true;
    } finally {

    }
  },

  async removeByCampaign(campaignId) {
    if (!campaignId) return 0;
    const db = await openDatabase();
    try {
      const tx = db.transaction(STORE, 'readwrite');
      const done = transactionDone(tx);
      const store = tx.objectStore(STORE);
      const ids = await requestResult(store.index('campaignKey').getAllKeys(String(campaignId)));
      ids.forEach(id => store.delete(id));
      await done;
      return ids.length;
    } finally {

    }
  }
});
