import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');

test('campaign collection loading validates the full collection shape', () => {
  assert.match(source, /function validCampaignCollection\(value\)/);
  assert.match(source, /Array\.isArray\(value\)&&value\.every/);
  assert.match(source, /Array\.isArray\(item\.workspace\.scenes\)/);
});

test('campaign collection writes keep a versioned full backup before the primary key', () => {
  const start = source.indexOf('function saveCampaignCollection(');
  const end = source.indexOf('\nfunction parseBackupCollection', start);
  const save = source.slice(start, end);
  assert.match(save, /backupCampaignCollection\(list\)/);
  assert.ok(save.indexOf('backupCampaignCollection(list)') < save.indexOf('localStorage.setItem(CAMPAIGNS_KEY,serialized)'));
  assert.match(source, /version:1,savedAt,campaigns:list/);
  assert.ok(source.includes('CAMPAIGNS_REVISION_KEY'));
  assert.ok(source.includes('backup.savedAt>revision'));
  assert.ok(source.includes('localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(savedAt))'));
});

test('corrupt campaign data is preserved and unsafe writes are blocked', () => {
  assert.match(source, /function preserveCorruptValue\(raw,label\)/);
  assert.match(source, /campaignRecoveryBlocked=true/);
  assert.match(source, /if\(campaignRecoveryBlocked\)return Promise\.resolve\(false\)/);
  assert.match(source, /campaign-recovery-warning/);
  assert.match(source, /No se puede crear una campaña hasta recuperar los datos originales/);
});

test('asset cleanup protects the last valid campaign backup and skips pruning if it cannot be validated', () => {
  assert.match(source, /function backupWorkspaceListForAssetCleanup\(\)/);
  assert.match(source, /parseBackupRecord\(raw\)\.campaigns\.map\(entry=>entry\.workspace\)/);
  assert.match(source, /if\(!backupWorkspaces\)return false/);
  assert.match(source, /await callWorkspaceModule\('assets','pruneUnused',\[\.\.\.workspaces,\.\.\.backupWorkspaces/);
  assert.match(source, /await pruneUnusedWorkspaceAssets\(\[\.\.\.campaigns\.map\(entry=>entry\.workspace\),savedWorkspace\]\)/);
  assert.match(source, /await pruneUnusedWorkspaceAssets\(\[\.\.\.campaigns\.map\(entry=>entry\.workspace\),state\]\)/);
});
