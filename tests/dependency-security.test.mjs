import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));

function isStableVersionAtLeast(version, minimum) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return false;
  const actual = version.split('.').map(Number);
  for (let index = 0; index < minimum.length; index += 1) {
    if (actual[index] !== minimum[index]) return actual[index] > minimum[index];
  }
  return true;
}

// Security floors come from the maintainer advisories linked in the dependency-fix report.
test('locked Next.js excludes the known vulnerable Next 16 releases', () => {
  const next = lock.packages['node_modules/next'];
  assert.ok(next, 'Next.js must remain present in the production dependency graph');
  assert.ok(isStableVersionAtLeast(next.version, [16, 3, 8]), `Next.js ${next.version} is below the 16.3.8 security floor`);
  assert.equal(next.version.split('.')[0], '16', 'this maintenance patch must remain on Next.js 16');
});

test('every locked sharp copy excludes known vulnerable image-decoding releases', () => {
  const copies = Object.entries(lock.packages).filter(([path]) => /(?:^|\/)node_modules\/sharp$/.test(path));
  assert.ok(copies.length > 0, 'the Next.js image optimizer dependency must remain installed');
  for (const [path, sharp] of copies) {
    assert.ok(isStableVersionAtLeast(sharp.version, [0, 35, 5]), `${path}: sharp ${sharp.version} is below the 0.35.5 security floor`);
  }
});

test('the PostCSS override does not reintroduce vulnerable source-map loading', () => {
  const copies = Object.entries(lock.packages).filter(([path]) => /(?:^|\/)node_modules\/postcss$/.test(path));
  assert.ok(copies.length > 0, 'the existing CSS build dependency must remain installed');
  for (const [path, postcss] of copies) {
    assert.ok(isStableVersionAtLeast(postcss.version, [8, 5, 23]), `${path}: PostCSS ${postcss.version} is below the 8.5.23 security floor`);
  }
});

test('Next.js runtime and lint integration resolve to the same release', () => {
  const nextVersion = lock.packages['node_modules/next'].version;
  assert.equal(lock.packages['node_modules/@next/env'].version, nextVersion);
  assert.equal(lock.packages['node_modules/eslint-config-next'].version, nextVersion);
  assert.equal(lock.packages['node_modules/@next/eslint-plugin-next'].version, nextVersion);
});
