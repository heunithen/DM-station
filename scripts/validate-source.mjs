import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = process.cwd();
const read = path => readFileSync(resolve(root, path), 'utf8');
const index = read('index.html');
const worker = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));

const failures = [];
const checkPath = (raw, label, generated = false) => {
  const clean = decodeURIComponent(raw.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
  if (!clean || clean === '.') return;
  const target = resolve(root, clean);
  if (target !== root && !target.startsWith(root + sep)) {
    failures.push(label + ' escapes the project: ' + raw);
    return;
  }
  if (existsSync(target)) return;
  if (generated && clean.startsWith('characters-html/data/')) {
    const source = resolve(root, 'characters/src/' + clean.split('/').at(-1));
    if (existsSync(source)) return;
  }
  failures.push(label + ' is missing: ' + raw);
};

if (/<style\b/i.test(index)) failures.push('index.html still contains inline style blocks.');
const inlineScripts = [...index.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/.test(match[1]) && !/type=["']importmap["']/.test(match[1]) && match[2].trim());
if (inlineScripts.length) failures.push('index.html still contains inline application scripts.');

const requiredShellAssets = new Set();
const normalizeAsset = raw => decodeURIComponent(raw.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
for (const match of index.matchAll(/<link\b([^>]*)>/gi)) {
  if (!/rel=["']stylesheet["']/.test(match[1])) continue;
  const href = match[1].match(/href=["']([^"']+)["']/i)?.[1];
  if (href && !/^https?:/i.test(href)) { checkPath(href, 'Stylesheet'); requiredShellAssets.add(normalizeAsset(href)); }
}
for (const match of index.matchAll(/<script\b([^>]*)>/gi)) {
  const src = match[1].match(/src=["']([^"']+)["']/i)?.[1];
  if (src && !/^https?:/i.test(src)) { checkPath(src, 'Script'); requiredShellAssets.add(normalizeAsset(src)); }
}
const precacheMatch = worker.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
if (!precacheMatch) {
  failures.push('sw.js does not expose a readable PRECACHE_URLS array.');
} else {
  const precacheUrls = [...precacheMatch[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  const precacheSet = new Set(precacheUrls.map(normalizeAsset));
  for (const asset of requiredShellAssets) {
    if (!precacheSet.has(asset)) failures.push('Required index.html asset is missing from PWA precache: ' + asset);
  }
  const seenPrecacheUrls = new Set();
  for (const url of precacheUrls) {
    if (seenPrecacheUrls.has(url)) failures.push('Duplicate PWA precache URL: ' + url);
    seenPrecacheUrls.add(url);
  }
}

for (const match of worker.matchAll(/'(\.\/[^']+)'/g)) {
  checkPath(match[1], 'PWA precache resource', true);
}
for (const icon of manifest.icons || []) checkPath(icon.src, 'PWA icon');

if (failures.length) {
  for (const failure of failures) console.error('FAIL: ' + failure);
  process.exitCode = 1;
} else {
  console.log('Source validation passed: external workspace assets, PWA precache and manifest icons are present.');
}
