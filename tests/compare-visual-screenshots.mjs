import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const [baseDir, headDir] = process.argv.slice(2);
assert.ok(baseDir && headDir, 'Uso: node tests/compare-visual-screenshots.mjs <base-dir> <head-dir>');

const pngs = async dir => (await readdir(dir)).filter(name => name.endsWith('.png')).sort();
const baseFiles = await pngs(baseDir);
const headFiles = await pngs(headDir);

assert.ok(baseFiles.length > 0, 'No se encontraron capturas de la versión base.');
assert.deepEqual(headFiles, baseFiles, 'La base y la rama deben generar el mismo conjunto de capturas.');

const differences = [];
for (const name of baseFiles) {
  const [base, head] = await Promise.all([
    readFile(path.join(baseDir, name)),
    readFile(path.join(headDir, name))
  ]);
  if (!base.equals(head)) differences.push(name);
}

if (differences.length) {
  throw new Error(
    'Se detectaron cambios visuales no aprobados en: ' + differences.join(', ') +
    '. Revisa el artefacto dm-station-visual-review. Para cambios visuales intencionales, aplica la etiqueta visual-change-approved a la PR.'
  );
}

process.stdout.write(
  'Comparación visual correcta: ' + baseFiles.length +
  ' capturas idénticas byte por byte (por tanto, píxel por píxel).\\n'
);
