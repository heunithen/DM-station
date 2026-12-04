import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('rules catalog is a non-empty array with required text fields', async () => {
  const rules = JSON.parse(await readFile(new URL('../src/tools-data/rules.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(rules));
  assert.ok(rules.length > 0);
  for (const [index, rule] of rules.entries()) {
    for (const field of ['name','category','description']) {
      assert.equal(typeof rule?.[field], 'string', `record ${index}: ${field}`);
      assert.ok(rule[field].trim(), `record ${index}: empty ${field}`);
    }
  }
});
