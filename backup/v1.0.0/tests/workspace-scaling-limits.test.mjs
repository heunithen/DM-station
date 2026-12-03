import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('scene camera and object scaling stay between 10% and 1000%', async () => {
  const source = await readFile(new URL('../src/workspace/workspace-core.js', import.meta.url), 'utf8');

  assert.match(source, /Math\.max\(\.1,Math\.min\(10,Number\(v\.zoom\)\|\|1\)\)/,
    'camera rendering must clamp zoom to 10%-1000%');
  assert.match(source, /Math\.max\(\.1,Math\.min\(10,Number\(next\)\|\|1\)\)/,
    'camera zoom controls must clamp zoom to 10%-1000%');
  assert.match(source, /Math\.max\(\.1,Math\.min\(10,Number\(item\.scale\)>0\?Number\(item\.scale\):1\)\)/,
    'object scaling must normalize the initial scale');
  assert.match(source, /Math\.max\(\.1,Math\.min\(10,initial\*Math\.exp\(exponent\)\)\)/,
    'drag scaling must clamp every update');
  assert.match(source, /const objectScale=Math\.max\(\.1,Math\.min\(10,Number\(item\.scale\)\|\|1\)\)/,
    'previously saved object scales must be normalized while rendering');
});
