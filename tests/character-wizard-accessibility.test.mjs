import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');

test('character creator announces each wizard step and moves focus to its heading', () => {
  const start = source.indexOf('function announceBuilderStep()');
  const end = source.indexOf('\nfunction renderBuilder()', start);
  const helper = source.slice(start, end);
  assert.match(helper, /aria-live','polite/);
  assert.match(helper, /aria-atomic','true/);
  assert.match(helper, /Paso '\+\(builderStep\+1\)\+' de 12/);
  assert.match(helper, /heading\.focus\(\{preventScroll:true\}\)/);
  assert.match(helper, /lastAnnouncedBuilderStep===builderStep/);
});
