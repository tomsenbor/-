import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sitemap from '../src/app/sitemap.js';
import config from '../next.config.mjs';
import { guides } from '../src/lib/guide-content.mjs';
import { archivedAiModels, currentAiModels, modelRoutes } from '../src/lib/model-data.mjs';

const entries = new Map(sitemap().map(entry => [new URL(entry.url).pathname, entry]));
test('the published video alias redirects instead of generating duplicate content', async () => {
  const redirects = await config.redirects();
  assert.deepEqual(redirects.find(rule => rule.source === '/videos/chatgpt-intro'), {
    source: '/videos/chatgpt-intro', destination: '/videos/chatgpt-3min-guide', permanent: true
  });
  assert.ok(!entries.has('/videos/chatgpt-intro'));
  const source = readFileSync(new URL('../src/app/videos/[slug]/page.js', import.meta.url), 'utf8');
  const paramsSource = source.slice(source.indexOf('export function generateStaticParams'), source.indexOf('export async function generateMetadata'));
  assert.doesNotMatch(paramsSource, /chatgpt-intro/);
  assert.match(source, /path: `\/videos\/\$\{video\.slug\}`/);
});
test('sitemap omits unverified modification dates instead of inventing a shared date', () => {
  for (const path of ['/', '/ai-tools', '/ai-models', '/ai-models/qwen3-8-max', '/china-ai-tools']) {
    assert.ok(entries.has(path));
    assert.equal(entries.get(path).lastModified, undefined, path);
  }
});
test('sitemap retains known tutorial dates and the documented subtitle content update', () => {
  for (const guide of guides) {
    assert.equal(entries.get(`/guides/${guide.slug}`).lastModified.toISOString(), new Date(guide.updatedAt).toISOString());
  }
  assert.equal(entries.get('/categories/ai-subtitle').lastModified.toISOString(), '2026-09-22T00:00:00.000Z');
});
test('legacy favicon resolves to the existing icon without changing model redirects', async () => {
  const redirects = await config.redirects();
  assert.deepEqual(redirects.find(rule => rule.source === '/favicon.ico'), {
    source: '/favicon.ico', destination: '/icon.svg', permanent: true
  });
  for (const model of archivedAiModels.filter(model => model.wasPublished && model.replacementModelSlug)) {
    assert.deepEqual(redirects.find(rule => rule.source === `/ai-models/${model.slug}`), {
      source: `/ai-models/${model.slug}`, destination: `/ai-models/${model.replacementModelSlug}`, permanent: true
    });
  }
});

test('published deprecated and legacy details redirect to current reading targets', async () => {
  const redirects = await config.redirects();
  for (const [slug, target] of [['gpt-5-3-codex', 'gpt-6-sol'],
    ['claude-sonnet-5', 'claude-sonnet-5-5'], ['claude-haiku-4-5', 'claude-haiku-5-5']]) {
    assert.equal(archivedAiModels.find(model => model.slug === slug)?.wasPublished, true);
    assert.deepEqual(redirects.find(rule => rule.source === `/ai-models/${slug}`), {
      source: `/ai-models/${slug}`, destination: `/ai-models/${target}`, permanent: true
    });
    assert.ok(!entries.has(`/ai-models/${slug}`));
  }
});

test('a restored current DeepSeek Pro detail is not masked by a permanent redirect', async () => {
  const redirects = await config.redirects();
  assert.ok(modelRoutes.includes('/ai-models/deepseek-v4-pro'));
  assert.ok(entries.has('/ai-models/deepseek-v4-pro'));
  assert.equal(redirects.some(rule => rule.source === '/ai-models/deepseek-v4-pro'), false);
});

test('current canonical model routes cannot also be redirect sources', async () => {
  const redirects = await config.redirects();
  const redirectSources = new Set(redirects.map(rule => rule.source));
  for (const model of currentAiModels) {
    assert.ok(entries.has(`/ai-models/${model.slug}`));
    assert.ok(!redirectSources.has(`/ai-models/${model.slug}`));
  }
  assert.ok(!entries.has('/ai-models/compare'));
});
