import { readFile } from 'node:fs/promises';

const path = new URL('../src/tools-data/rules.json', import.meta.url);
const rules = JSON.parse(await readFile(path, 'utf8'));
if (!Array.isArray(rules) || rules.length === 0) {
  throw new Error('rules.json must contain a non-empty array.');
}
for (const [index, rule] of rules.entries()) {
  for (const field of ['name', 'category', 'description']) {
    if (typeof rule?.[field] !== 'string' || !rule[field].trim()) {
      throw new Error(`rules.json record ${index} has an invalid ${field}.`);
    }
  }
}
console.log(`Validated ${rules.length} rules catalog records.`);
