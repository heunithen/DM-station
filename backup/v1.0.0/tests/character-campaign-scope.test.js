import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCharactersForCampaign } from '../characters-html/js/storage.js';

const records = [
  { id: 'a-new', name: 'A newer', campaignId: 'campaign-a', updatedAt: 30 },
  { id: 'b', name: 'B', campaignId: 'campaign-b', updatedAt: 20 },
  { id: 'legacy', name: 'Legacy', updatedAt: 10 },
  { id: 'a-old', name: 'A older', campaignId: 'campaign-a', updatedAt: 5 }
];

test('a campaign only receives characters assigned to that campaign', () => {
  const result = filterCharactersForCampaign(records, { campaignId: 'campaign-a' });
  assert.deepEqual(result.map(row => row.id), ['a-new', 'a-old']);
});

test('unassigned legacy characters are only included when explicitly requested', () => {
  const result = filterCharactersForCampaign(records, {
    campaignId: 'campaign-a',
    includeUnassigned: true
  });
  assert.deepEqual(result.map(row => row.id), ['a-new', 'legacy', 'a-old']);
});

test('unassigned characters stay separate from every campaign', () => {
  const result = filterCharactersForCampaign(records, { campaignId: null });
  assert.deepEqual(result.map(row => row.id), ['legacy']);
});

test('the compatibility call without a campaign filter still returns all records', () => {
  const result = filterCharactersForCampaign(records);
  assert.deepEqual(result.map(row => row.id), ['a-new', 'b', 'legacy', 'a-old']);
});
