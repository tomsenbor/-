import assert from 'node:assert/strict';
import test from 'node:test';

import { archivedAiModels, currentAiModels, getModelBySlug, modelRoutes } from '../src/lib/model-data.mjs';
import { modelSourceById } from '../src/lib/model-sources.mjs';

const newlyVerifiedSlugs = [
  'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna',
  'claude-opus-5-5', 'claude-fable-5-1', 'claude-mythos-5-1',
  'claude-sonnet-5-5', 'claude-haiku-5-5', 'mistral-large-4',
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
  assert.equal(currentAiModels.length, modelRoutes.length);
});

test('newly added exact facts point to registered official sources and retain their verified dates', () => {
  const fieldsBySlug = {
    'gpt-6-astra': ['officialModelId', 'contextWindow', 'maxOutputTokens', 'releaseDate'],
    'gpt-6-luna': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'claude-opus-5-5': ['officialModelId'],
    'claude-fable-5-1': ['officialModelId'],
    'claude-mythos-5-1': ['officialModelId'],
    'claude-sonnet-5-5': ['officialModelId', 'releaseDate'],
    'claude-haiku-5-5': ['officialModelId', 'releaseDate'],
    'mistral-large-4': ['officialModelId', 'releaseDate', 'contextWindow'],
    'gemini-3-8-flash': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'deepseek-v4-1-flash': ['officialModelId', 'contextWindow', 'maxOutputTokens'],
    'qwen3-8-max': ['officialModelId', 'contextWindow', 'maxOutputTokens', 'parameterCount'],
    'qwen3-8-flash': ['officialModelId', 'contextWindow'],
    'grok-4-7': ['officialModelId', 'contextWindow'],
    'glm-5-3': ['officialModelId', 'releaseDate'],
    'glm-5-3-flash': ['officialModelId']
  };

  for (const [slug, fields] of Object.entries(fieldsBySlug)) {
    const model = getModelBySlug(slug);
    const verifiedAt = '2026-10-09';
    assert.equal(model.lastVerifiedAt, verifiedAt, `${slug} model review date`);
    for (const fieldName of fields) {
      const fact = model[fieldName];
      assert.equal(fact.status, 'verified', `${slug}.${fieldName} should be verified`);
      assert.equal(fact.verifiedAt, verifiedAt, `${slug}.${fieldName} review date`);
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
      standard: { short: [2, 0.1, 2.5, 10], long: [4, 0.2, 5, 15] },
      batch: { short: [1, 0.05, 1.25, 5], long: [2, 0.1, 2.5, 7.5] },
      flex: { short: [1, 0.05, 1.25, 5], long: [2, 0.1, 2.5, 7.5] },
      fast: { short: [4, 0.2, 5, 20], long: [8, 0.4, 10, 30] }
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
    assert.equal(model.pricing.verifiedAt, '2026-10-09');
    assert.equal(model.batchApi.value, true);
    assert.equal(model.promptCaching.value, true);
    const card = slug === 'gpt-6-sol' ? 'openai-gpt-6-1-sol' : `openai-${slug}`;
    assert.equal(model.batchApi.sourceId, card);
    assert.equal(model.promptCaching.sourceId, card);
  }
});

test('DeepSeek V4 Flash is retired while the official V4 Pro service remains current', () => {
  for (const slug of ['deepseek-v4-flash']) {
    assert.equal(getModelBySlug(slug), undefined);
    assert.ok(!modelRoutes.includes(`/ai-models/${slug}`));
    assert.equal(archivedAiModels.find((model) => model.slug === slug)?.replacementModelSlug, 'deepseek-v4-1-flash');
  }
  assert.equal(getModelBySlug('deepseek-v4-pro').lifecycleStatus, 'stable');
  assert.ok(modelRoutes.includes('/ai-models/deepseek-v4-pro'));
  assert.ok(!archivedAiModels.some(model => model.slug === 'deepseek-v4-pro'));
});

test('Muse access failure stays pending while independently readable model prices are verified', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  assert.equal(muse.version, '1.3');
  assert.equal(muse.apiAvailable.status, 'needs-review');
  assert.equal(muse.apiAvailable.value, null);
  assert.equal(muse.contextWindow.status, 'needs-review');
  assert.equal(muse.inputModalities.value, null);
  assert.equal(muse.officialModelId.status, 'needs-review');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.pricing.status, 'needs-review');

  const deepseek = getModelBySlug('deepseek-v4-1-flash');
  assert.equal(deepseek.pricing.status, 'verified');
  assert.equal(deepseek.pricing.sourceId, 'deepseek-v4-pricing');
  assert.equal(deepseek.pricing.standard.input, 0.3);
  assert.equal(deepseek.releaseDate.value, '2026-09-10');
  assert.equal(deepseek.releaseDate.sourceId, 'deepseek-v4-1-flash-release');

  const claude = getModelBySlug('claude-opus-5-5');
  assert.equal(claude.releaseDate.value, '2026-09-22');
  assert.equal(claude.pricing.standard.input, 4);
  assert.equal(claude.pricing.standard.output, 20);
});

test('latest Claude records use parameters confirmed by their own official model cards', () => {
  for (const slug of ['claude-fable-5-1', 'claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']) {
    const model = getModelBySlug(slug);
    const sourceId = `anthropic-${slug.replace('claude-', '')}`;
    for (const [fieldName, expectedValue] of Object.entries({
      contextWindow: 1000000,
      maxOutputTokens: 128000,
      knowledgeCutoff: '2026-06'
    })) {
      assert.equal(model[fieldName].value, expectedValue, `${slug}.${fieldName}`);
      assert.equal(model[fieldName].status, 'verified');
      assert.equal(model[fieldName].sourceId, sourceId);
      assert.equal(model[fieldName].verifiedAt, '2026-10-09');
    }
    assert.equal(model.reasoningModes.status, 'verified');
    assert.equal(model.reasoningModes.sourceId, sourceId);
    assert.deepEqual(model.reasoningModes.value, ['claude-fable-5-1', 'claude-opus-5-5'].includes(slug) ? ['adaptive thinking (always on)'] : ['adaptive thinking']);
  }
  assert.equal(getModelBySlug('claude-mythos-5-1').contextWindow.value, 1000000);
  assert.equal(getModelBySlug('claude-mythos-5-1').contextWindow.sourceId, 'anthropic-mythos-5-1');
});

test('GPT-6.1 Sol does not inherit an unrelated GPT-6 release date', () => {
  const releaseDate = getModelBySlug('gpt-6-sol').releaseDate;
  assert.equal(releaseDate.status, 'verified');
  assert.equal(releaseDate.value, '2026-09-29');
  assert.equal(releaseDate.sourceId, 'openai-changelog');
});

test('published detail URLs for superseded records permanently redirect to a current replacement', async () => {
  const { default: config } = await import('../next.config.mjs');
  const redirects = await config.redirects();
  const modelRedirects = redirects.filter((item) => item.source.startsWith('/ai-models/'));
  assert.equal(modelRedirects.length, archivedAiModels.filter(model => model.wasPublished && model.replacementModelSlug).length);
  assert.ok(modelRedirects.every((item) => item.permanent));
  for (const item of modelRedirects) {
    assert.ok(modelRoutes.includes(item.destination), `${item.source} should redirect to a generated model route`);
  }
});
