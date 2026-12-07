import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('campaign character sharing is wired to the active campaign', async () => {
  const [index, core, sharing] = await Promise.all([
    read('../index.html'),
    read('../src/workspace/workspace-core.js'),
    read('../src/workspace/campaign-sharing.js')
  ]);
  assert.match(index, /id="campaignShareBtn"/);
  assert.match(index, /campaign-sharing\.js/);
  assert.match(core, /getActiveCampaign:/);
  assert.match(sharing, /dmstation-campaign-invite:/);
  assert.match(sharing, /\/api\/invites/);
});

test('guest creator sends characters through the campaign invite instead of local storage', async () => {
  const [html, app, worker, schema] = await Promise.all([
    read('../characters-html/index.html'),
    read('../characters-html/js/app.js'),
    read('../cloudflare/worker.js'),
    read('../cloudflare/schema.sql')
  ]);
  assert.match(html, /transfer-config\.js/);
  assert.match(app, /const guestInvite=/);
  assert.match(app, /La ficha quedó pendiente de aprobación/);
  assert.match(worker, /submitMatch/);
  assert.match(worker, /owner_hash/);
  assert.match(schema, /status IN \('pending','accepted','rejected'\)/);
});
