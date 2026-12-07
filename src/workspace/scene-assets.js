/* IndexedDB-backed storage for scene maps, images and attachments.
 * Legacy Base64 fields are migrated only after the binary asset is safely stored.
 */
(() => {
  const DB_NAME = 'dmstation-scene-assets-v1';
  const STORE = 'assets';
  let dbPromise;
  const urlCache = new Map();
  const MAX_SCENE_ASSET_BYTES = 25 * 1024 * 1024;
  const MIME_BY_EXTENSION = {
    png:['image/png'],jpg:['image/jpeg'],jpeg:['image/jpeg'],webp:['image/webp'],gif:['image/gif'],
    bmp:['image/bmp','image/x-ms-bmp'],avif:['image/avif'],
    pdf:['application/pdf'],txt:['text/plain'],doc:['application/msword'],
    docx:['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    mp3:['audio/mpeg'],ogg:['audio/ogg','application/ogg','audio/vorbis'],
    wav:['audio/wav','audio/x-wav','audio/wave','audio/vnd.wave']
  };
  const ALLOWED_SCENE_MIMES = new Set(Object.values(MIME_BY_EXTENSION).flat());
  function validateBlob(blob, name = 'Archivo') {
    if (!(blob instanceof Blob)) throw new Error('El archivo seleccionado no es válido.');
    if (!Number.isFinite(blob.size) || blob.size <= 0) throw new Error('El archivo está vacío o tiene un tamaño inválido.');
    if (blob.size > MAX_SCENE_ASSET_BYTES) throw new Error('El archivo supera el límite de 25 MB.');
    const extension = String(name).split('.').pop().toLowerCase();
    const expected = MIME_BY_EXTENSION[extension] || null;
    const type = String(blob.type || '').toLowerCase().split(';')[0].trim();
    if (type && type !== 'application/octet-stream' && !ALLOWED_SCENE_MIMES.has(type)) {
      throw new Error('El formato del archivo no está admitido por DM Station.');
    }
    if (expected && type && type !== 'application/octet-stream' && !expected.includes(type)) {
      throw new Error('La extensión y el tipo MIME del archivo no coinciden.');
    }
    if (!expected && !ALLOWED_SCENE_MIMES.has(type)) {
      throw new Error('No se reconoce el formato del archivo. Usa una imagen, PDF, TXT, DOC/DOCX o audio MP3/OGG/WAV.');
    }
    return true;
  }
  function validateBatch(files) {
    if (!Array.isArray(files)) throw new Error('La selección de archivos no es válida.');
    let totalBytes = 0;
    for (const file of files) {
      validateBlob(file, file?.name || 'Archivo');
      totalBytes += file.size;
    }
    if (totalBytes > 100 * 1024 * 1024) throw new Error('El lote supera el límite total de 100 MB.');
    return true;
  }


  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      let settled = false;
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => {
        const db = request.result;
        if (settled) { db.close(); return; }
        settled = true;
        resolve(db);
        // Ask the browser to protect this origin's local campaign data from routine eviction.
        if (globalThis.navigator?.storage?.persist) globalThis.navigator.storage.persist().catch(() => {});
      };
      request.onerror = () => {
        if (settled) return;
        settled = true;
        dbPromise = null;
        reject(request.error || new Error('No se pudo abrir IndexedDB.'));
      };
      request.onblocked = () => {
        if (settled) return;
        settled = true;
        dbPromise = null;
        reject(new Error('IndexedDB está bloqueado por otra pestaña de DM Station.'));
      };
    });
    return dbPromise;
  }

  function makeId() {
    return 'scene-asset-' + (globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2));
  }

  async function putBlob(blob, name = 'Archivo') {
    validateBlob(blob, name);
    const id = makeId();
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ id, name, type: blob.type || 'application/octet-stream', size: blob.size, blob, createdAt: Date.now() });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('No se pudo guardar el archivo en IndexedDB.'));
      tx.onabort = () => reject(tx.error || new Error('Se canceló el guardado del archivo.'));
    });
    return id;
  }

  async function putDataUrl(dataUrl, name = 'Archivo') {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) throw new Error('El archivo heredado no contiene una imagen Base64 válida.');
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error('No se pudo convertir el archivo heredado.');
    return putBlob(await response.blob(), name);
  }

  async function get(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('No se pudo leer el archivo.'));
    });
  }

  async function getUrl(id) {
    if (urlCache.has(id)) return urlCache.get(id);
    const record = await get(id);
    if (!record?.blob) throw new Error('No se encontró un archivo guardado en IndexedDB: ' + id);
    const url = URL.createObjectURL(record.blob);
    urlCache.set(id, url);
    return url;
  }

  async function hydrateRecord(record, name) {
    if (!record || typeof record !== 'object') return;
    const legacy = record.sourceDataUrl || record.dataUrl;
    if (!record.assetId && typeof legacy === 'string' && legacy.startsWith('data:')) {
      record.assetId = await putDataUrl(legacy, record.name || name || 'Archivo');
      delete record.sourceDataUrl;
      delete record.dataUrl;
    }
    if (record.assetId) record.assetUrl = await getUrl(record.assetId);
  }

  async function hydrateWorkspace(workspace) {
    for (const scene of workspace?.scenes || []) {
      for (const file of scene.files || []) await hydrateRecord(file, file.name);
      for (const layer of scene.layers || []) {
        for (const item of layer.items || []) await hydrateRecord(item, item.name);
      }
    }
    return workspace;
  }


  async function pruneUnused(workspaces) {
    const used = new Set();
    const visit = workspace => {
      for (const scene of workspace?.scenes || []) {
        for (const file of scene.files || []) if (file.assetId) used.add(file.assetId);
        for (const layer of scene.layers || []) for (const item of layer.items || []) if (item.assetId) used.add(item.assetId);
      }
    };
    for (const workspace of workspaces || []) visit(workspace);
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.getAll();
      request.onsuccess = () => {
        for (const record of request.result || []) if (!used.has(record.id)) {
          store.delete(record.id);
          const url = urlCache.get(record.id);
          if (url) URL.revokeObjectURL(url);
          urlCache.delete(record.id);
        }
      };
      request.onerror = () => reject(request.error || new Error('No se pudo revisar el almacenamiento de archivos.'));
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('No se pudo limpiar el almacenamiento de archivos.'));
    });
  }

  async function prepareWorkspace(workspace) {
    // This step is idempotent. Base64 is removed only after its blob is committed.
    for (const scene of workspace?.scenes || []) {
      for (const file of scene.files || []) await hydrateRecord(file, file.name);
      for (const layer of scene.layers || []) {
        for (const item of layer.items || []) await hydrateRecord(item, item.name);
      }
    }
    const saved = JSON.parse(JSON.stringify(workspace));
    for (const scene of saved.scenes || []) {
      for (const file of scene.files || []) delete file.assetUrl;
      for (const layer of scene.layers || []) for (const item of layer.items || []) delete item.assetUrl;
    }
    return saved;
  }

  window.DMWorkspaceCore.registerModule('assets',{hydrateWorkspace,prepareWorkspace,pruneUnused,get,getUrl,putBlob,putDataUrl,validateBlob,validateBatch});
})();
