import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const helper = source.match(/function isCurrentLibraryResult\(requestId,campaignId,latestRequestId,currentCampaignId\)\{[^}]*\}/)?.[0];
if (!helper) throw new Error('isCurrentLibraryResult helper not found');
const isCurrent = vm.runInNewContext('(' + helper + ')');

test('only the latest character library request for the current campaign may render', () => {
  assert.equal(isCurrent(4, 'campaign-A', 4, 'campaign-A'), true);
  assert.equal(isCurrent(3, 'campaign-A', 4, 'campaign-A'), false);
  assert.equal(isCurrent(4, 'campaign-A', 4, 'campaign-B'), false);
});

test('renderLibrary checks request identity after asynchronous read and on error', () => {
  const start = source.indexOf('async function renderLibrary()');
  const end = source.indexOf('\nfunction ', start + 10);
  const render = source.slice(start, end);
  assert.match(render, /const requestId=\+\+libraryRenderRequestId,campaignId=htmlCreatorSceneContext\.campaignId/);
  assert.ok((render.match(/isCurrentLibraryResult\(/g) || []).length >= 2);
});
