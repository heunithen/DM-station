import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('character creator uses local system font stacks without remote font requests', async () => {
  const css = await readFile(new URL('../characters-html/css/styles.css', import.meta.url), 'utf8');
  assert.ok(!css.includes('fonts.googleapis.com'));
  assert.ok(!css.includes('fonts.gstatic.com'));
  assert.ok(css.includes("font-family:system-ui,'Liberation Sans',sans-serif"));
  assert.ok(css.includes("Georgia,'Liberation Serif',serif"));
});
