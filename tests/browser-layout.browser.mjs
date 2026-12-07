import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary'
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const baseUrl = 'http://127.0.0.1:' + address.port;
let browser;

async function measureOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  assert.ok(metrics.document <= metrics.viewport + 1, label + ': documento desborda horizontalmente: ' + JSON.stringify(metrics));
  assert.ok(metrics.body <= metrics.viewport + 1, label + ': body desborda horizontalmente: ' + JSON.stringify(metrics));
}

try {
  browser = await chromium.launch({ headless: true });

  const workspace = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await workspace.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await workspace.locator('#welcomeEnter').click();
  await workspace.locator('#createCampaign').click();
  await workspace.locator('#newCampaignName').fill('Prueba visual automatizada');
  await workspace.locator('#newCampaignName').press('Enter');
  await workspace.locator('#stage').waitFor({ state: 'visible' });

  await workspace.evaluate(() => {
    window.DMWorkspaceCore.addSceneItem('Fichas', {
      type: 'character-card',
      name: 'Personaje de prueba',
      species: 'Humano',
      characterClass: 'Guerrero',
      level: 1,
      x: 2100,
      y: 1600,
      expanded: false
    });
  });
  const characterCard = workspace.locator('#sceneElements .scene-character-card[data-object]').first();
  await characterCard.waitFor({ state: 'visible' });
  await characterCard.dblclick({ position: { x: 35, y: 18 } });
  await workspace.locator('#sceneElements .scene-character-card[data-expanded="true"]').waitFor({ state: 'visible' });
  assert.ok(await workspace.locator('#sceneElements .scene-character-expanded').count() === 1, 'El doble clic debe ampliar la ficha del personaje en el tablero.');
  await workspace.locator('#sceneElements .scene-character-card[data-expanded="true"]').dblclick({ position: { x: 35, y: 18 } });
  await workspace.locator('#sceneElements .scene-character-card[data-expanded="false"]').waitFor({ state: 'visible' });

  const desktop = await workspace.evaluate(() => ({
    viewport: window.innerWidth,
    stage: document.querySelector('#stage').getBoundingClientRect().width,
    rightPanel: document.querySelector('.right').getBoundingClientRect().width
  }));
  assert.ok(desktop.stage > 500, 'El tablero debe conservar un ancho útil en escritorio.');
  assert.ok(desktop.rightPanel >= 200, 'El panel lateral debe conservar un ancho legible en escritorio.');
  const treeSizes = await workspace.evaluate(() => {
    const panel = document.querySelector('.right');
    const add = (className, parent = panel) => {
      const node = document.createElement('div');
      node.className = className;
      node.textContent = 'Elemento de prueba';
      parent.append(node);
      return node;
    };
    const folder = add('folder-name');
    const scene = add('tree-scene');
    const layerWrap = add('tree-node');
    const layer = add('tree-layer-name', layerWrap);
    const objects = add('tree-objects');
    const object = add('tree-object', objects);
    const music = add('folder-music-note');
    const toggle = add('tree-toggle');
    const size = node => parseFloat(getComputedStyle(node).fontSize);
    return { folder:size(folder), scene:size(scene), layer:size(layer), object:size(object), music:size(music), toggle:size(toggle) };
  });
  assert.deepEqual(treeSizes, {folder:16,scene:14,layer:13,object:12,music:10,toggle:11}, 'La jerarquía tipográfica del árbol lateral debe conservar sus tamaños diferenciados.');
  await measureOverflow(workspace, 'Workspace escritorio');

  const cards = await workspace.evaluate(() => {
    const root = document.querySelector('#sceneElements');
    const stat = document.createElement('article');
    stat.className = 'scene-statblock';
    stat.innerHTML = '<header><b>Dragón antiguo</b><small>Dragón enorme</small></header><div class="monster-statblock"><div class="monster-statblock-profile">CA 22 · PG 300</div><div class="monster-statblock-section">Acciones</div><p class="monster-statblock-action"><strong>Aliento</strong> Daño de fuego.</p></div>';
    const spell = document.createElement('article');
    spell.className = 'scene-spell-card';
    spell.innerHTML = '<header><b>Rayo abrasador</b><span>Nivel 2 · Evocación</span></header><p>Creas tres rayos de fuego y eliges sus objetivos.</p><footer>Tiempo de lanzamiento: acción</footer>';
    const mini = document.createElement('article');
    mini.className = 'character-mini-card character-summary-card';
    mini.innerHTML = '<header class="summary-card-header"><img alt="" src=""><div><b>Aventurero de prueba</b><small>Humano · Guerrero</small></div></header><div class="summary-card-main"><div class="summary-abilities"><span><b>FUE</b><strong>16 (+3)</strong></span></div></div>';
    root.append(stat, spell, mini);
    const read = node => {
      const rect = node.getBoundingClientRect();
      return { width: rect.width, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
    };
    return {
      stat: read(stat),
      spell: read(spell),
      mini: read(mini),
      spellTitleSize: parseFloat(getComputedStyle(spell.querySelector('header b')).fontSize),
      spellBodySize: parseFloat(getComputedStyle(spell.querySelector('p')).fontSize),
      miniTitleSize: parseFloat(getComputedStyle(mini.querySelector('b')).fontSize)
    };
  });
  assert.ok(cards.stat.width > 250 && cards.stat.scrollWidth <= cards.stat.clientWidth + 1, 'El statblock debe tener ancho legible y sin overflow interno.');
  assert.ok(cards.spell.width > 250 && cards.spell.scrollWidth <= cards.spell.clientWidth + 1, 'La carta de conjuro debe tener ancho legible y sin overflow interno.');
  assert.ok(cards.spellTitleSize > cards.spellBodySize, 'El título de la carta de conjuro debe destacar sobre su descripción.');
  assert.ok(cards.mini.width >= 600 && cards.miniTitleSize >= 18, 'La minificha debe conservar jerarquía y ancho de lectura.');

  await workspace.setViewportSize({ width: 390, height: 844 });
  await workspace.waitForTimeout(100);
  await measureOverflow(workspace, 'Workspace móvil');
  const mobileStage = await workspace.locator('#stage').evaluate(node => node.getBoundingClientRect().width);
  assert.ok(mobileStage > 80, 'El tablero debe seguir siendo utilizable en móvil.');

  const creator = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await creator.goto(baseUrl + '/characters-html/index.html', { waitUntil: 'domcontentloaded' });
  await creator.locator('.app-shell').waitFor({ state: 'visible' });
  await measureOverflow(creator, 'Creador escritorio');
  await creator.locator('[data-go="builder"]').first().click();
  await creator.locator('#builder.active').waitFor({ state: 'visible' });
  await measureOverflow(creator, 'Creador constructor');

  await creator.setViewportSize({ width: 390, height: 844 });
  await creator.waitForTimeout(100);
  await measureOverflow(creator, 'Creador móvil');

  const embeddedCharacterId = await creator.evaluate(async () => {
    const { CharacterStorageHTML } = await import('/characters-html/js/storage.js');
    const character = await CharacterStorageHTML.save({
      name: 'Ficha completa de prueba',
      campaignId: null,
      characterClass: 'Guerrero',
      species: 'Humano',
      background: 'Soldado',
      level: 1,
      abilities: { Fuerza: 16, Destreza: 14, Constitución: 15, Inteligencia: 10, Sabiduría: 12, Carisma: 8 },
      savingThrowProficiencies: ['Fuerza', 'Constitución'],
      skills: ['Atletismo'],
      sheet: { hitPoints: 12, maxHitPoints: 12, hitDice: '1d10', proficiencyBonus: 2, speed: 30 }
    });
    return character.id;
  });
  const embeddedSheet = await browser.newPage({ viewport: { width: 1120, height: 1218 } });
  await embeddedSheet.goto(baseUrl + '/characters-html/?embedSheet=' + encodeURIComponent(embeddedCharacterId), { waitUntil: 'domcontentloaded' });
  await embeddedSheet.locator('#character-sheet-content .sheet-identity h2').waitFor({ state: 'visible' });
  assert.equal(await embeddedSheet.locator('#character-sheet-content .sheet-identity h2').textContent(), 'Ficha completa de prueba');
  assert.equal(await embeddedSheet.locator('#character-sheet-content .sheet-abilities').count(), 1, 'La ficha incrustada debe usar la hoja completa del creador.');
  assert.equal(await embeddedSheet.locator('#character-sheet-content .sheet-subtabs').count(), 1, 'La ficha incrustada debe conservar las pestañas reales de la hoja.');
  assert.equal(await embeddedSheet.locator('.tabs').isVisible(), false, 'La navegación del creador no debe aparecer dentro de la ficha incrustada.');
  await measureOverflow(embeddedSheet, 'Ficha completa incrustada');

  process.stdout.write('Pruebas de navegador correctas: workspace, panel lateral, statblock, carta de conjuro, minificha, constructor y overflow en escritorio/móvil.\n');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
