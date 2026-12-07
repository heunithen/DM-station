import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDir = process.env.DMSTATION_SCREENSHOT_DIR;
const isBaselineCapture = process.env.DMSTATION_BASELINE === '1';
if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
async function capture(page, name) {
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode ? image.decode().catch(() => {}) : Promise.resolve()));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  if (screenshotDir) await page.screenshot({ path: path.join(screenshotDir, name + '.png'), fullPage: true });
}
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
  await capture(workspace, '01-welcome-desktop');
  await workspace.locator('#welcomeEnter').click();
  await workspace.locator('#createCampaign').click();
  const campaignDialog = workspace.locator('#createCampaignDialog form[role="dialog"]');
  await campaignDialog.waitFor({ state: 'visible' });
  assert.equal(await campaignDialog.getAttribute('aria-modal'), 'true');
  assert.equal(await campaignDialog.getAttribute('aria-labelledby'), 'createCampaignTitle');
  assert.equal(await workspace.locator('#newCampaignName').evaluate(el => document.activeElement === el), true);
  await workspace.keyboard.press('Shift+Tab');
  assert.equal(await workspace.evaluate(() => document.activeElement.textContent.trim()), 'Crear campaña');
  await workspace.keyboard.press('Tab');
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'newCampaignName');
  await workspace.keyboard.press('Escape');
  await workspace.locator('#createCampaignDialog').waitFor({ state: 'detached' });
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'createCampaign');
  await workspace.locator('#createCampaign').click();
  await workspace.locator('#newCampaignName').fill('Prueba visual automatizada');
  await workspace.locator('#newCampaignName').press('Enter');
  await workspace.locator('#stage').waitFor({ state: 'visible' });

  await workspace.evaluate(() => {
    const opener = document.createElement('button');
    opener.id = 'mapEditorTestOpener';
    opener.textContent = 'Abrir editor de mapa';
    document.body.append(opener);
    opener.focus();
    DMWorkspaceCore.call('scene', 'openMapEditor', {
      dataUrl: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect width=%22100%22 height=%22100%22 fill=%22%232a2a2a%22/%3E%3C/svg%3E',
      name: 'Mapa de prueba'
    });
  });
  const mapDialog = workspace.locator('.map-editor-panel[role="dialog"]');
  await mapDialog.waitFor({ state: 'visible' });
  await workspace.waitForFunction(() => {
    const image = document.getElementById('mapEditorImage');
    return image && image.complete && image.naturalWidth > 0;
  });
  assert.equal(await mapDialog.getAttribute('aria-modal'), 'true');
  assert.equal(await mapDialog.getAttribute('aria-labelledby'), 'mapEditorTitle');
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'mapEditorName');
  await workspace.keyboard.press('Shift+Tab');
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'mapEditorSave');
  await workspace.keyboard.press('Tab');
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'mapEditorName');
  await workspace.keyboard.press('Escape');
  await workspace.locator('.map-editor-screen').waitFor({ state: 'detached' });
  assert.equal(await workspace.evaluate(() => document.activeElement.id), 'mapEditorTestOpener');
  await workspace.locator('#mapEditorTestOpener').evaluate(el => el.remove());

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
  await capture(workspace, '02-workspace-desktop');

  await workspace.setViewportSize({ width: 390, height: 844 });
  await workspace.waitForTimeout(100);
  await measureOverflow(workspace, 'Workspace móvil');
  const mobileStage = await workspace.locator('#stage').evaluate(node => node.getBoundingClientRect().width);
  assert.ok(mobileStage > 80, 'El tablero debe seguir siendo utilizable en móvil.');
  await capture(workspace, '03-workspace-mobile');
  await workspace.setViewportSize({ width: 1366, height: 768 });
  await workspace.evaluate(({ title, html }) => {
    const module = document.getElementById('module');
    module.classList.remove('hidden');
    module.style.display = 'block';
    module.style.position = 'fixed';
    module.style.top = '78px';
    module.style.right = '105px';
    module.style.width = '520px';
    module.style.height = '600px';
    document.getElementById('moduleTitle').textContent = title;
    document.getElementById('moduleBody').innerHTML = html;
  }, { title: 'Bestiario', html: "<div class=\"bestiary-tool\">\n  <p>Consulta de criaturas y creación de encuentros.</p>\n  <div class=\"bestiary-filters\">\n    <label>VD <select><option>Todos</option><option>5</option></select></label>\n    <label>Tipo <select><option>Dragón</option><option>Humanoide</option></select></label>\n  </div>\n  <div class=\"bestiary-actions\"><button class=\"module-btn\">Crear token</button><button class=\"module-btn bestiary-statblock\">Ver ficha</button></div>\n  <div class=\"bestiary-description\">\n    <h3>Dragón azul adulto</h3>\n    <p>Un depredador alado que domina las tormentas y las arenas.</p>\n    <pre>Dragón Grande · Legal maligno\nCA 19 · PG 225 · Velocidad 40 pies, vuelo 80 pies</pre>\n    <div class=\"monster-statblock\">\n      <div class=\"monster-statblock-profile\">FUE +6 · DES +0 · CON +5 · INT +2 · SAB +3 · CAR +4</div>\n      <div class=\"monster-statblock-line\">Resistencias: relámpago. Sentidos: visión ciega 30 pies.</div>\n      <div class=\"monster-statblock-action\"><strong>Aliento eléctrico.</strong> Línea de relámpago; salvación de Destreza CD 19.</div>\n    </div>\n  </div>\n</div>" });
  await capture(workspace, '07-bestiary-module-desktop');
  await workspace.evaluate(({ title, html }) => {
    document.getElementById('moduleTitle').textContent = title;
    document.getElementById('moduleBody').innerHTML = html;
  }, { title: 'Conjuros y reglas', html: "<div class=\"spell-entry\">\n  <details class=\"spell-card\" open>\n    <summary><b>Palabra de curación</b><small> Nivel 1 · Evocación</small></summary>\n    <div class=\"spell-card-text\"><p>Una criatura que puedas ver recupera puntos de golpe gracias a una palabra de poder restaurador.</p></div>\n    <div class=\"spell-card-stats\"><span><small>Alcance</small><b>60 pies</b></span><span><small>Duración</small><b>Instantánea</b></span></div>\n    <div class=\"spell-card-footer\"><button class=\"module-btn\" data-spell-card>Colocar carta</button></div>\n  </details>\n</div>\n<div class=\"rule-card\">\n  <header><b>Descanso largo</b><small>Reglas de recuperación</small></header>\n  <div class=\"rule-description\"><p>Un descanso largo permite recuperar recursos y representa un periodo de reposo prolongado.</p><p>El personaje recupera puntos de golpe y dados de golpe según las reglas aplicables.</p></div>\n  <footer>Manual del jugador · Reglas 2024</footer>\n</div>" });
  await capture(workspace, '08-spells-rules-module-desktop');
  await workspace.evaluate(html => {
    document.getElementById('module').classList.add('hidden');
    document.getElementById('sceneElements').innerHTML = html;
  }, "<div class=\"token\" style=\"left:130px;top:110px\">\n  <div class=\"token-mark\">A</div>\n  <div class=\"token-bubble token-hp-bubble\">12</div>\n  <div class=\"token-temp-bubble\">5</div>\n  <div class=\"token-ac-bubble\">16</div>\n  <span>Aria Valen</span>\n</div>\n<div class=\"canvas-note\" data-note-color=\"yellow\" style=\"left:260px;top:80px;width:190px\">\n  <strong>Objetivo</strong><p>La puerta está sellada con un símbolo antiguo.</p><small>Nota del DM · Escena actual</small>\n</div>\n<div class=\"character-mini-card character-summary-card cyber-character-sheet\" style=\"left:500px;top:70px\">\n  <header class=\"summary-card-header\"><div class=\"mini-card-placeholder\">A</div><div><b>Aria Valen</b><small>Exploradora · Nivel 5</small><em>Humana · Guardabosques</em></div></header>\n  <div class=\"summary-card-main\">\n    <section class=\"summary-abilities\"><h4>Características</h4><span><b>FUE</b><strong>+1</strong></span><span><b>DES</b><strong>+4</strong></span><span><b>CON</b><strong>+2</strong></span></section>\n    <section class=\"summary-combat-grid\"><h4>Combate</h4><span><b>PG</b><strong>42/42</strong></span><span><b>CA</b><strong>16</strong></span><span><b>Iniciativa</b><strong>+4</strong></span></section>\n    <section class=\"summary-attacks\"><h4>Acciones</h4><div>Arco largo +7 · 1d8+4</div><div>Espada corta +7 · 1d6+4</div></section>\n  </div>\n  <footer>Competencia +3 · Velocidad 35 pies · Percepción pasiva 15</footer>\n</div>");
  await capture(workspace, '09-tokens-notes-minisheet-desktop');
  await workspace.evaluate(() => {
    const overlay = document.getElementById('diceOverlay');
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex';
    document.getElementById('diceOverlaySubtitle').textContent = 'Tirada de salvación · Destreza';
    document.getElementById('diceStage').innerHTML = '<div class="dice-canvas-wrap"><div class="die-icon die-d20">18</div></div><div class="dice-canvas-wrap"><div class="die-icon die-d6">4</div></div>';
    document.getElementById('diceTotal').textContent = '18';
    document.getElementById('diceVerdict').textContent = 'ÉXITO LIMPIO';
    document.getElementById('diceBreakdown').textContent = 'd20: 16 + 2 · Daño: 4';
  });
  await workspace.waitForTimeout(1000);
  await capture(workspace, '10-dice-result-desktop');

  const creator = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await creator.goto(baseUrl + '/characters-html/index.html', { waitUntil: 'domcontentloaded' });
  await creator.locator('.app-shell').waitFor({ state: 'visible' });
  await capture(creator, '04-creator-home-desktop');
  await measureOverflow(creator, 'Creador escritorio');
  await creator.locator('[data-go="builder"]').first().click();
  await creator.locator('#builder.active').waitFor({ state: 'visible' });
  const stepLive = creator.locator('#builder-step-live');
  if (!isBaselineCapture) {
    await stepLive.waitFor({ state: 'attached' });
    assert.equal(await stepLive.getAttribute('role'), 'status');
    assert.equal(await stepLive.getAttribute('aria-live'), 'polite');
    assert.match(await stepLive.textContent(), /^Paso 1 de 12:/);
    assert.equal(await creator.evaluate(() => document.activeElement.getAttribute('tabindex')), '-1');
    await creator.evaluate(() => document.activeElement.blur());
  }
  await capture(creator, '05-creator-builder-desktop');
  await creator.locator('[data-wizard-next]').click();
  await creator.waitForFunction(() => document.querySelector('.builder-wizard-meta strong')?.textContent.includes('Paso 2 de 12'));
  if (!isBaselineCapture) {
    await creator.waitForFunction(() => document.getElementById('builder-step-live')?.textContent.startsWith('Paso 2 de 12:'));
    assert.equal(await creator.evaluate(() => document.activeElement.getAttribute('tabindex')), '-1');
    await creator.evaluate(() => document.activeElement.blur());
  }
  await capture(creator, '12-creator-step-two-desktop');
  await measureOverflow(creator, 'Creador constructor');

  await creator.setViewportSize({ width: 390, height: 844 });
  await creator.waitForTimeout(100);
  await measureOverflow(creator, 'Creador móvil');
  await capture(creator, '06-creator-builder-mobile');

  process.stdout.write('Pruebas de navegador correctas: workspace, panel lateral, statblock, carta de conjuro, minificha, constructor, overflow y foco/teclado de los diálogos de campaña y mapa.\n');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
