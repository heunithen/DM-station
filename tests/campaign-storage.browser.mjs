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
const baseUrl = 'http://127.0.0.1:' + server.address().port;
let browser;

async function openCampaignScreen(seed, patchStorage) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.addInitScript(({ values, patch }) => {
    for (const [key, value] of Object.entries(values || {})) localStorage.setItem(key, value);
    if (patch === 'fail-primary-write') {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dmstation-campaigns-v1') throw new DOMException('Quota exceeded', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    }
  }, { values: seed || {}, patch: patchStorage || '' });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('#welcomeEnter').click();
  await page.locator('#createCampaign').waitFor({ state: 'visible' });
  return page;
}

try {
  browser = await chromium.launch({ headless: true });

  const recoveredCampaign = {
    id: 'backup-campaign',
    name: 'Campaña recuperada desde respaldo',
    updatedAt: Date.now(),
    workspace: { scenes: [] }
  };
  const backup = JSON.stringify({ version: 1, savedAt: Date.now(), campaigns: [recoveredCampaign] });
  const recovered = await openCampaignScreen({
    'dmstation-campaigns-v1': '{contenido principal dañado',
    'dmstation-campaigns-backup-v1': backup,
    'dmstation-campaigns-revision-v1': '0'
  });
  await recovered.locator('.campaign-recovery-warning').waitFor({ state: 'visible' });
  assert.match(await recovered.locator('#campaignList').innerText(), /Campaña recuperada desde respaldo/);
  const recoveryState = await recovered.evaluate(() => ({
    primary: localStorage.getItem('dmstation-campaigns-v1'),
    backup: localStorage.getItem('dmstation-campaigns-backup-v1')
  }));
  assert.doesNotThrow(() => JSON.parse(recoveryState.primary),
    'La lista principal debe restaurarse desde el backup. Estado: ' + JSON.stringify(recoveryState));
  const restored = JSON.parse(recoveryState.primary);
  assert.equal(restored[0].id, 'backup-campaign');
  const preservedPrimary = await recovered.evaluate(() => Object.keys(localStorage)
    .filter(key => key.startsWith('dmstation-campaigns-corrupt-primary-'))
    .map(key => localStorage.getItem(key)));
  assert.deepEqual(preservedPrimary, ['{contenido principal dañado'],
    'El contenido dañado debe conservarse antes de restaurar el respaldo.');
  await recovered.close();

  const blocked = await openCampaignScreen({
    'dmstation-campaigns-v1': '{principal dañado',
    'dmstation-campaigns-backup-v1': '{respaldo dañado'
  });
  await blocked.locator('.campaign-recovery-warning').waitFor({ state: 'visible' });
  await blocked.locator('#createCampaign').click();
  assert.equal(await blocked.locator('#createCampaignDialog').count(), 0,
    'No se debe permitir crear campañas cuando no existe una recuperación segura.');
  assert.equal(await blocked.evaluate(() => localStorage.getItem('dmstation-campaigns-v1')), '{principal dañado');
  await blocked.close();

  const legacyWorkspace = JSON.stringify({ activeScene: 0, scenes: [{ id: 'legacy-scene', name: 'Escena heredada', layers: [] }] });
  const migrated = await openCampaignScreen({ 'dmstation-workspace-v4': legacyWorkspace });
  assert.match(await migrated.locator('#campaignList').innerText(), /Confines de Valdoria/);
  await migrated.locator('#createCampaign').click();
  await migrated.locator('#newCampaignName').fill('Campaña nueva tras migración');
  await migrated.locator('#newCampaignName').press('Enter');
  await migrated.locator('#stage').waitFor({ state: 'visible' });
  await migrated.waitForFunction(() => {
    const list = JSON.parse(localStorage.getItem('dmstation-campaigns-v1') || '[]');
    return list.some(item => item.name === 'Campaña nueva tras migración');
  });
  const migrationResult = await migrated.evaluate(() => ({
    legacy: localStorage.getItem('dmstation-workspace-v4'),
    campaigns: JSON.parse(localStorage.getItem('dmstation-campaigns-v1') || '[]')
  }));
  assert.equal(migrationResult.legacy, null, 'La copia heredada no debe seguir duplicando el workspace tras guardar.');
  assert.ok(migrationResult.campaigns.some(item => item.name === 'Confines de Valdoria'));
  assert.ok(migrationResult.campaigns.some(item => item.name === 'Campaña nueva tras migración'));
  await migrated.close();

  const explicitSave = await openCampaignScreen({});
  await explicitSave.locator('#createCampaign').click();
  await explicitSave.locator('#newCampaignName').fill('Campaña para probar Guardar');
  await explicitSave.locator('#newCampaignName').press('Enter');
  await explicitSave.locator('#stage').waitFor({ state: 'visible' });
  await explicitSave.waitForFunction(() => document.querySelector('.status')?.textContent.includes('Guardado local'));
  await explicitSave.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'dmstation-campaigns-v1') throw new DOMException('Quota exceeded', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await explicitSave.locator('#saveBtn').click();
  await explicitSave.waitForFunction(() => document.querySelector('.status')?.textContent === 'Error al guardar archivos');
  assert.equal(await explicitSave.locator('#saveBtn').isDisabled(), false,
    'El botón Guardar debe recuperar su estado tras un error.');
  await explicitSave.close();

  const failedSave = await openCampaignScreen({}, 'fail-primary-write');
  await failedSave.locator('#createCampaign').click();
  await failedSave.locator('#newCampaignName').fill('No debe confirmarse');
  await failedSave.locator('#newCampaignName').press('Enter');
  await failedSave.locator('#createCampaignDialog').waitFor({ state: 'visible' });
  assert.equal(await failedSave.locator('#campaignList .campaign-card').count(), 0,
    'Una escritura fallida no debe añadir visualmente una campaña como guardada.');
  assert.equal(await failedSave.evaluate(() => localStorage.getItem('dmstation-campaigns-v1')), null);
  await failedSave.close();

  process.stdout.write('Pruebas de navegador correctas: recuperación desde respaldo, conservación de datos dañados, bloqueo ante corrupción, migración heredada y fallos de guardado sin confirmación falsa.\\n');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
