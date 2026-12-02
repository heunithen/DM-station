import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const moduleFiles = {
  core: 'src/workspace/workspace-core.js',
  tools: 'src/workspace/workspace-tools.js',
  scene: 'src/workspace/workspace-scene.js',
  panels: 'src/workspace/workspace-panels.js',
  journal: 'src/workspace/workspace-journal.js'
};
const sources = Object.fromEntries(
  Object.entries(moduleFiles).map(([name, path]) => [name, read(path)])
);
const integrations = {
  dice: read('src/workspace/dice-log.js'),
  contextMenu: read('src/workspace/scene-context-menu.js'),
  grid: read('src/workspace/grid-emphasis.js'),
  encounterRules: read('src/tools-data/encounter-rules.js'),
  assets: read('src/workspace/scene-assets.js')
};

test('workspace scripts keep their implementation details inside local scopes', () => {
  for (const [name, source] of Object.entries(sources)) {
    assert.match(source, /^\(function\(\)\s*\{/);
    assert.match(source.trimEnd(), /\}\)\(\);$/);
    assert.ok(source.includes('const $=s=>document.querySelector(s)'), name + ' must own its DOM query helper');
  }
});

test('cross-module service calls resolve to registered methods', () => {
  const registered = {};
  for (const source of [...Object.values(sources), integrations.dice, integrations.assets, integrations.encounterRules]) {
    for (const match of source.matchAll(/registerModule\('([^']+)',\{([\s\S]*?)\}\);/g)) {
      const methods = [...match[2].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*(?=:|,|$)/g)].map(item => item[1]);
      registered[match[1]] = new Set(methods);
    }
  }

  for (const [file, source] of Object.entries(sources)) {
    for (const match of source.matchAll(/(?:DMWorkspaceCore|sceneCore|panelsCore|toolsCore)\.call\('([^']+)','([^']+)'/g)) {
      assert.ok(
        registered[match[1]]?.has(match[2]),
        file + ' calls missing service ' + match[1] + '.' + match[2]
      );
    }
  }
});

test('workspace modules do not call functions owned by another module directly', () => {
  const declarations = {};
  for (const [name, source] of Object.entries(sources)) {
    declarations[name] = new Set(
      [...source.matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)/gm)]
        .map(match => match[1] || match[2])
    );
  }

  for (const [owner, names] of Object.entries(declarations)) {
    for (const functionName of names) {
      for (const [consumer, source] of Object.entries(sources)) {
        if (consumer === owner || declarations[consumer].has(functionName)) continue;
        const directCall = new RegExp('(?<![\\w$.])' + functionName + '\\s*\\(');
        assert.doesNotMatch(
          source,
          directCall,
          consumer + ' must not call ' + owner + '.' + functionName + ' directly'
        );
      }
    }
  }
});

test('index loads the core before modules that register services', () => {
  const html = read('index.html');
  const order = [
    'src/workspace/workspace-core.js',
    'src/workspace/scene-assets.js',
    'src/tools-data/encounter-rules.js',
    'src/workspace/workspace-tools.js',
    'src/workspace/workspace-scene.js',
    'src/workspace/dice-log.js',
    'src/workspace/workspace-journal.js',
    'src/workspace/workspace-panels.js',
    'src/workspace/grid-emphasis.js',
    'src/workspace/scene-context-menu.js'
  ].map(path => html.indexOf(path));
  assert.ok(order.every(index => index >= 0));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('auxiliary workspace scripts use explicit APIs instead of removed globals', () => {
  assert.match(integrations.contextMenu, /contextCore\.call\('panels','openModule'/);
  assert.match(integrations.contextMenu, /contextCore\.addSceneItem\('Notas'/);
  assert.doesNotMatch(integrations.contextMenu, /(?<![\\w$.])(?:openModule|closeModule|scene|selectedLayer|render|persist|toast)\s*\(/);

  assert.match(integrations.dice, /diceCore\.notify\(/);
  assert.match(integrations.dice, /diceCore\.call\('panels','openModule','Dados'\)/);
  assert.doesNotMatch(integrations.dice, /(?<![\\w$.])(?:toast|openModule)\s*\(/);

  assert.doesNotMatch(integrations.grid, /\bgridMenu\b/);
  assert.ok(integrations.encounterRules.startsWith('(function(){'));
  assert.ok(integrations.encounterRules.includes("registerModule('encounterRules'"));
  assert.ok(integrations.assets.includes("registerModule('assets'"));
  assert.ok(integrations.encounterRules.trimEnd().endsWith('})();'));
});

test('shared character, music, dice and scene state stays inside registered modules', () => {
  assert.match(sources.panels, /getCharacters:\(\)=>sceneCharacters/);
  assert.match(sources.tools, /toolsCore\.call\('panels','getCharacters'\)/);
  assert.match(sources.scene, /sceneCore\.call\('panels','getCharacters'\)/);
  assert.match(sources.core, /callWorkspaceModule\('scene','getClipboard'\)/);
  assert.match(sources.core, /callWorkspaceModule\('assets','prepareWorkspace'/);
  assert.match(sources.core, /callWorkspaceModule\('assets','hydrateWorkspace'/);
  assert.match(sources.core, /callWorkspaceModule\('assets','pruneUnused'/);
  assert.match(sources.scene, /sceneCore\.call\('assets','putBlob'/);
  assert.match(sources.panels, /panelsCore\.call\('assets','putBlob'/);
  assert.match(sources.tools, /toolsCore\.call\('encounterRules','getApi'\)/);
  assert.match(sources.core, /\bactivateObjectScaleMode\b/);
  assert.match(integrations.dice, /registerModule\('dice',\{rollFromExternal:rollDiceFromExternal,initDiceTool\}\)/);

  const all = [...Object.values(sources), ...Object.values(integrations)].join('\n');
  for (const removedGlobal of [
    'window.dmStationCharacters',
    'window.dmMusicSceneId',
    'window.dmMusicCurrentFolder',
    'window.DMWorkspaceScene',
    'window.DMSceneAssets',
    'window.DMEncounterRules',
    'window.startObjectScaling',
    'window.activateObjectScaleMode',
    'window.exitObjectScaleMode',
    'window.rollDiceFromExternal',
    'window.initDiceTool',
    'window.DMStationDice3D'
  ]) assert.ok(!all.includes(removedGlobal), 'unexpected shared global: ' + removedGlobal);
});

test('workspace modules expose only the core as an application-level window API', () => {
  const all = [...Object.values(sources), ...Object.values(integrations)].join('\n');
  const browserProperties = new Set(['location', 'addEventListener', 'dispatchEvent', 'innerHeight']);
  const applicationGlobals = [...new Set(
    [...all.matchAll(/window\.([A-Za-z_$][\w$]*)/g)]
      .map(match => match[1])
      .filter(name => !browserProperties.has(name))
  )];
  assert.deepEqual(applicationGlobals, ['DMWorkspaceCore']);
});
