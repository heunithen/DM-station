const CACHE_VERSION = 'dm-station-shell-__BUILD_VERSION__';
const SHELL_CACHE = CACHE_VERSION;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const PRECACHE_URLS = [
  './',
  './index.html',
  './src/workspace/scene-assets.js',
  './src/workspace/scene-navigation.js',
  './src/workspace/character-color-system.js',
  './src/workspace/welcome-screen.js',
  './src/workspace/workspace-core.js',
  './src/workspace/workspace-tools.js',
  './src/workspace/workspace-scene.js',
  './src/workspace/workspace-panels.js',
  './src/workspace/dice-log.js',
  './src/workspace/workspace-journal.js',
  './src/workspace/grid-emphasis.js',
  './src/workspace/scene-context-menu.js',
  './src/workspace/styles/01-base.css',
  './src/workspace/styles/01-scene-canvas.css',
  './src/workspace/styles/01-workspace-panels.css',
  './src/workspace/styles/01-tool-catalogs.css',
  './src/workspace/styles/01-notes-music-rules.css',
  './src/workspace/styles/01-grid-map-responsive.css',
  './src/workspace/styles/02-design-system.css',
  './src/workspace/styles/03-dice-controls.css',
  './src/workspace/styles/04-campaign-panels.css',
  './src/workspace/styles/05-content-formatting.css',
  './src/workspace/styles/06-dice-character.css',
  './src/workspace/styles/07-final-overrides.css',
  './src/workspace/styles/08-character-color-system.css',
  './src/workspace/styles/09-journal.css',
  './src/workspace/styles/10-scene-navigation.css',
  './src/workspace/styles/11-welcome-screen.css',
  './src/workspace/styles/12-editorial-polish.css',
  './calibracion-d20.html',
  './manifest.webmanifest',
  './pwa.js',
  './assets/pwa-icon.svg',
  './assets/DMstation%20logo.png',
  './assets/DM%20screen%20icon.png',
  './assets/beast%20icon.png',
  './assets/d20icon.webp',
  './assets/dice%20icon.webp',
  './assets/dice3d.js',
  './assets/vendor/three/build/three.module.js',
  './assets/vendor/three/build/three.core.js',
  './assets/vendor/three/examples/jsm/loaders/GLTFLoader.js',
  './assets/vendor/three/examples/jsm/utils/BufferGeometryUtils.js',
  './assets/vendor/three/examples/jsm/environments/RoomEnvironment.js',
  './assets/D20%20dorado.glb',
  './assets/dungeons__dragons_d20_die.glb',
  './assets/ecounter%20icon.png',
  './assets/iniciative%20icon.png',
  './assets/key.png',
  './assets/magic%20icon.webp',
  './assets/notes%20icon.png',
  './assets/orbe%20Azul.png',
  './assets/orbe%20rojo.png',
  './assets/personaje.webp',
  './assets/moveicon.png',
  './assets/scaleicon.png',
  './assets/deleicon.png',
  './assets/rulzicon.png',
  './src/tools-data/encounter-rules.js',
  './src/tools-data/monsters.json',
  './src/tools-data/rules.json',
  './src/characters/data/classFeatures.json',
  './src/characters/data/items.json',
  './src/characters/data/levelProgression.json',
  './src/characters/data/levelUpChoiceDefinitions.json',
  './src/characters/data/spells.json',
  './src/characters/data/subclassProgression.json',
  './characters-html/index.html',
  './characters-html/css/styles.css',
  './characters-html/js/app.js',
  './characters-html/js/storage.js',
  './characters-html/js/data-catalog.js',
  './characters-html/js/builder-data.js',
  './characters-html/js/background-characteristics.js',
  './characters-html/js/class-features.js',
  './characters-html/data/classFeatures.json',
  './characters-html/data/equipmentCatalog.json',
  './characters-html/data/items.json',
  './characters-html/data/spells.json',
  './characters-html/data/subclassProgression.json'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(PRECACHE_URLS);
    // Activate the new shell immediately so clients do not keep running
    // stale cached JavaScript after a GitHub Pages deployment.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name =>
      name.startsWith('dm-station-') &&
      name !== SHELL_CACHE &&
      name !== RUNTIME_CACHE
    ).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return (await caches.match(request)) ||
      (fallbackUrl ? await caches.match(fallbackUrl) : null) ||
      Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  if (request.mode === 'navigate' && sameOrigin) {
    const path = url.pathname;
    const isCreator = path.includes('/characters-html') || path.includes('/characters/');
    const isCalibration = path.endsWith('/calibracion-d20.html');
    const fallback = isCreator ? './characters-html/index.html' : isCalibration ? './calibracion-d20.html' : './index.html';
    event.respondWith(networkFirst(request, fallback));
    return;
  }

  if (sameOrigin) {
    event.respondWith(cacheFirst(request));
  }
});
