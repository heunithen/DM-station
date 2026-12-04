import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-tools.js', import.meta.url), 'utf8');
const helper = source.match(/function removeInitiativeParticipant\(participants,turnIndex,removedId\)\{[\s\S]*?\n\}/)?.[0];
if (!helper) throw new Error('removeInitiativeParticipant helper not found');
const removeParticipant = vm.runInNewContext('(' + helper + ')');

const players = ['A','B','C','D'].map(id => ({ id }));

test('removing a participant before the active turn preserves the active participant', () => {
  const result = removeParticipant(players, 3, 'B');
  assert.deepEqual(result.participants.map(p => p.id), ['A','C','D']);
  assert.equal(result.turn, 2);
  assert.equal(result.participants[result.turn].id, 'D');
});

test('removing a participant after the active turn leaves the turn unchanged', () => {
  const result = removeParticipant(players, 1, 'D');
  assert.equal(result.turn, 1);
  assert.equal(result.participants[result.turn].id, 'B');
});

test('removing the active participant selects the next one, or the previous one at round end', () => {
  const middle = removeParticipant(players, 1, 'B');
  assert.equal(middle.participants[middle.turn].id, 'C');
  const last = removeParticipant(players, 3, 'D');
  assert.equal(last.participants[last.turn].id, 'C');
  assert.equal(removeParticipant(players, 0, 'A').turn, 0);
  assert.equal(removeParticipant([players[0]], 0, 'A').turn, 0);
});
