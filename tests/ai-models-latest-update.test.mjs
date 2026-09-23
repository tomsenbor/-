import assert from 'node:assert/strict';
import test from 'node:test';

import { archivedAiModels, currentAiModels, getModelBySlug, modelRoutes } from '../src/lib/model-data.mjs';
import { modelSourceById } from '../src/lib/model-sources.mjs';

const newlyVerifiedSlugs = [
  'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna',
  'claude-opus-5-5', 'claude-fable-5-1', 'claude-mythos-5-1',
  'gemini-3-8-flash', 'deepseek-v4-1-flash',
  'qwen3-8-max', 'qwen3-8-flash', 'muse-spark', 'grok-4-7',
  'glm-5-3', 'glm-5-3-flash'
];

test('latest official model lines are represented by unique current records and detail routes', () => {
  for (const slug of newlyVerifiedSlugs) {
    assert.ok(getModelBySlug(slug), `${slug} should be in the current model directory`);
    assert.ok(modelRoutes.includes(`/ai-models/${slug}`), `${slug} should receive a detail route`);
  }
  assert.equal(new Set(currentAiModels.map((model) => model.slug)).size, currentAiModels.length);
  assert.equal(currentAiModels.length, 33);
});

test('newly added exact facts point to official sources verified on 2026-09-23', () => {
  const fieldsBySlug = {
    'gpt-6-astra': ['officialModelId', 'contextWindow', 'maxOutputTokens', 'releaseDate'],
    'gpt-6-sol': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'gpt-6-luna': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'claude-opus-5-5': ['officialModelId'],
    'claude-fable-5-1': ['officialModelId'],
    'claude-mythos-5-1': ['officialModelId'],
    'gemini-3-8-flash': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'deepseek-v4-1-flash': ['officialModelId', 'parameterCount'],
    'qwen3-8-max': ['officialModelId', 'contextWindow', 'maxOutputTokens', 'parameterCount'],
    'qwen3-8-flash': ['officialModelId', 'contextWindow'],
    'muse-spark': ['webAvailable'],
    'grok-4-7': ['officialModelId', 'contextWindow'],
    'glm-5-3': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'glm-5-3-flash': ['officialModelId']
  };

  for (const [slug, fields] of Object.entries(fieldsBySlug)) {
    const model = getModelBySlug(slug);
    assert.equal(model.lastVerifiedAt, '2026-09-23', `${slug} model review date`);
    for (const fieldName of fields) {
      const fact = model[fieldName];
      assert.equal(fact.status, 'verified', `${slug}.${fieldName} should be verified`);
      assert.equal(fact.verifiedAt, '2026-09-23', `${slug}.${fieldName} review date`);
      assert.ok(modelSourceById.has(fact.sourceId), `${slug}.${fieldName} should reference a registered official source`);
    }
  }
  assert.equal(getModelBySlug('qwen3-8-max').snapshotId, 'qwen3.8-max-0902');
  assert.equal(getModelBySlug('deepseek-v4-1-flash').activeParameterCount.status, 'official-unpublished');
});

test('GPT-6 flagship entries expose every published official pricing tier and related capabilities', () => {
  const expected = {
    'gpt-6-astra': {
      standard: { short: [10, 1, 12.5, 50], long: [20, 2, 25, 75] },
      batch: { short: [5, 0.5, 6.25, 25], long: [10, 1, 12.5, 37.5] },
      flex: { short: [5, 0.5, 6.25, 25], long: [10, 1, 12.5, 37.5] },
      fast: { short: [20, 2, 25, 100], long: [40, 4, 50, 150] }
    },
    'gpt-6-sol': {
      standard: { short: [2, 0.2, 2.5, 10], long: [4, 0.4, 5, 15] },
      batch: { short: [1, 0.1, 1.25, 5], long: [2, 0.2, 2.5, 7.5] },
      flex: { short: [1, 0.1, 1.25, 5], long: [2, 0.2, 2.5, 7.5] },
      fast: { short: [4, 0.4, 5, 20], long: [8, 0.8, 10, 30] }
    },
    'gpt-6-luna': {
      standard: { short: [0.1, 0.01, 0.125, 0.5], long: [0.2, 0.02, 0.25, 0.75] },
      batch: { short: [0.05, 0.005, 0.0625, 0.25], long: [0.1, 0.01, 0.125, 0.375] },
      flex: { short: [0.05, 0.005, 0.0625, 0.25], long: [0.1, 0.01, 0.125, 0.375] },
      fast: { short: [0.2, 0.02, 0.25, 1], long: [0.4, 0.04, 0.5, 1.5] }
    }
  };

  for (const [slug, prices] of Object.entries(expected)) {
    const model = getModelBySlug(slug);
    const tier = (tierName, contextName) => {
      const price = model.pricing.processingTiers[tierName][contextName];
      return [price.input, price.cachedInput, price.cacheWrite, price.output];
    };
    for (const tierName of ['standard', 'batch', 'flex', 'fast']) {
      assert.deepEqual(tier(tierName, 'shortContext'), prices[tierName].short, `${slug} ${tierName} short-context`);
      assert.deepEqual(tier(tierName, 'longContext'), prices[tierName].long, `${slug} ${tierName} long-context`);
    }
    assert.equal(model.pricing.sourceId, 'openai-pricing-current');
    assert.equal(model.pricing.verifiedAt, '2026-09-23');
    assert.equal(model.batchApi.value, true);
    assert.equal(model.promptCaching.value, true);
    assert.equal(model.batchApi.sourceId, 'openai-pricing-current');
    assert.equal(model.promptCaching.sourceId, 'openai-pricing-current');
  }
});

test('DeepSeek V4 endpoints no longer appear as independent current models and point to V4.1 Flash', () => {
  for (const slug of ['deepseek-v4-pro', 'deepseek-v4-flash']) {
    assert.equal(getModelBySlug(slug), undefined);
    assert.ok(!modelRoutes.includes(`/ai-models/${slug}`));
    assert.equal(archivedAiModels.find((model) => model.slug === slug)?.replacementModelSlug, 'deepseek-v4-1-flash');
  }
});

test('Muse Spark API preview is verified without inventing an API ID or price', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.apiAvailable.status, 'verified');
  assert.equal(muse.apiAvailable.value, true);
  assert.equal(muse.officialModelId.status, 'official-unpublished');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.pricing.status, 'official-unpublished');

  const deepseek = getModelBySlug('deepseek-v4-1-flash');
  assert.equal(deepseek.pricing.status, 'needs-review');
  assert.equal(deepseek.releaseDate.value, '2026-09-10');
  assert.equal(deepseek.releaseDate.sourceId, 'deepseek-v4-1-flash-release');

  const claude = getModelBySlug('claude-opus-5-5');
  assert.equal(claude.releaseDate.status, 'official-unpublished');
  assert.equal(claude.pricing.status, 'official-unpublished');
});

test('published detail URLs for superseded records permanently redirect to a current replacement', async () => {
  const { default: config } = await import('../next.config.mjs');
  const redirects = await config.redirects();
  const modelRedirects = redirects.filter((item) => item.source.startsWith('/ai-models/'));
  assert.equal(modelRedirects.length, 12);
  assert.ok(modelRedirects.every((item) => item.permanent));
  for (const item of modelRedirects) {
    assert.ok(modelRoutes.includes(item.destination), `${item.source} should redirect to a generated model route`);
  }
});
