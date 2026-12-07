import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const comparator = path.join(root, 'tests/compare-visual-screenshots.mjs');

test('visual screenshot comparator accepts identical captures and rejects changed pixels', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'dmstation-visual-'));
  const base = path.join(temp, 'base');
  const head = path.join(temp, 'head');
  await mkdir(base);
  await mkdir(head);
  try {
    await writeFile(path.join(base, 'scene.png'), Buffer.from([1, 2, 3, 4]));
    await writeFile(path.join(head, 'scene.png'), Buffer.from([1, 2, 3, 4]));
    const identical = spawnSync(process.execPath, [comparator, base, head], { encoding: 'utf8' });
    assert.equal(identical.status, 0, identical.stderr);
    assert.match(identical.stdout, /1 capturas idénticas/);

    await writeFile(path.join(head, 'scene.png'), Buffer.from([1, 2, 3, 5]));
    const changed = spawnSync(process.execPath, [comparator, base, head], { encoding: 'utf8' });
    assert.notEqual(changed.status, 0);
    assert.match(changed.stderr, /Se detectaron cambios visuales no aprobados/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
