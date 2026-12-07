import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('token label and quick dice dock styles no longer need duplicate important overrides', async () => {
  const css = await readFile(new URL('../src/workspace/styles/07-final-overrides.css', import.meta.url), 'utf8');
  const tokenCss = await readFile(new URL('../src/workspace/styles/10-scene-navigation.css', import.meta.url), 'utf8');
  const hpRules = tokenCss.match(/#sceneElements \.token \.token-label-hp\s*\{/g) || [];
  assert.equal(hpRules.length, 1);
  const quickDiceRules = css.match(/#quickDiceDock \.quick-die-roll(?:>\.quick-die-roll-icon)?\s*\{[^}]*\}/g) || [];
  assert.ok(quickDiceRules.length >= 2);
  assert.ok(quickDiceRules.every(rule => !rule.includes('!important')));
  assert.ok(!tokenCss.includes('min-height:14px!important'));
  assert.ok(!tokenCss.includes('font-size:11px!important'));
});
