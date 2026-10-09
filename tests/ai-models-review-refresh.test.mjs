import assert from 'node:assert/strict';
import test from 'node:test';

import { archivedAiModels, currentAiModels, getModelBySlug } from '../src/lib/model-data.mjs';
import { modelSourceById } from '../src/lib/model-sources.mjs';
import { checkModelFreshness } from '../scripts/check-model-freshness.mjs';

const reviewDate = '2026-09-23';
const previouslyExpiredSlugs = [
  'gpt-5-3-codex', 'gpt-oss-120b', 'gpt-oss-20b',
  'claude-sonnet-5', 'claude-haiku-4-5',
  'gemini-3-1-pro-preview', 'gemini-3-5-flash-lite',
  'qwen3-7-plus', 'llama-4-scout', 'llama-4-maverick',
  'grok-build-0-1', 'mistral-medium-3-5', 'mistral-small-4',
  'mistral-large-3', 'ministral-3-14b', 'ministral-3-8b',
  'ministral-3-3b', 'codestral-25-08', 'kimi-k3'
];

test('Anthropic current model records use official API IDs instead of invented minor-version suffixes', () => {
  assert.equal(getModelBySlug('claude-opus-5-5').name, 'Claude Opus 5.5');
  assert.equal(getModelBySlug('claude-opus-5-5').officialModelId.value, 'claude-opus-5-5');
  assert.equal(getModelBySlug('claude-fable-5-1').name, 'Claude Fable 5.1');
  assert.equal(getModelBySlug('claude-fable-5-1').officialModelId.value, 'claude-fable-5-1');
  assert.equal(getModelBySlug('claude-mythos-5-1').name, 'Claude Mythos 5.1');
  assert.equal(getModelBySlug('claude-mythos-5-1').officialModelId.value, 'claude-mythos-5-1');
  assert.equal(archivedAiModels.find(model => model.slug === 'claude-haiku-4-5').officialModelId, 'claude-haiku-4-5-20251001');
  assert.equal(modelSourceById.get('anthropic-deprecations').verifiedAt, '2026-10-09');
});

test('the active catalog reflects the latest officially published OpenAI and Anthropic model IDs', () => {
  const sol = getModelBySlug('gpt-6-sol');
  assert.equal(sol.name, 'GPT-6.1 Sol');
  assert.equal(sol.officialModelId.value, 'gpt-6.1-sol');
  assert.equal(sol.contextWindow.value, 1050000);
  assert.equal(sol.maxOutputTokens.value, 128000);
  assert.equal(sol.knowledgeCutoff.value, '2026-04-30');
  assert.equal(sol.pricing.standard.input, 2);
  assert.equal(sol.pricing.standard.output, 10);

  assert.equal(getModelBySlug('claude-opus-5-5').name, 'Claude Opus 5.5');
  assert.equal(getModelBySlug('claude-opus-5-5').officialModelId.value, 'claude-opus-5-5');
  assert.equal(getModelBySlug('claude-fable-5-1').name, 'Claude Fable 5.1');
  assert.equal(getModelBySlug('claude-fable-5-1').officialModelId.value, 'claude-fable-5-1');
  assert.equal(getModelBySlug('claude-mythos-5-1').name, 'Claude Mythos 5.1');
  assert.equal(getModelBySlug('claude-mythos-5-1').officialModelId.value, 'claude-mythos-5-1');
  assert.ok(getModelBySlug('claude-haiku-5-5'));
  assert.equal(getModelBySlug('claude-haiku-5-5').officialModelId.value, 'claude-haiku-5-5');
});

test('Meta and Mistral current records use the latest official releases without promotional price claims', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  assert.equal(muse.version, '1.3');
  assert.equal(muse.releaseDate.value, null);
  assert.equal(muse.releaseDate.status, 'needs-review');
  assert.equal(muse.releaseDate.sourceId, 'meta-muse-spark-1-3-release');

  const large = getModelBySlug('mistral-large-4');
  assert.equal(large.name, 'Mistral Large 4');
  assert.equal(large.lifecycleStatus, 'preview');
  assert.equal(large.releaseDate.value, '2026-10-06');
  assert.equal(large.contextWindow.value, 1000000);
  assert.equal(large.parameterCount.value, 1050000000000);
  assert.equal(large.activeParameterCount.value, 52000000000);
  assert.equal(large.officialModelId.value, 'mistral-large-4');
  assert.equal(large.pricing.status, 'verified');
  assert.equal(large.pricing.standard.input, 1.36);
  assert.equal(large.pricing.variants.find(item => item.id === 'launch-sale').standard.input, 0.68);
});

test('Muse Spark preserves the catalog record but discloses the unread 1.3 facts', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  assert.equal(muse.version, '1.3');
  assert.equal(muse.lifecycleStatus, 'needs-review');
  assert.equal(muse.classificationStatus, 'needs-review');
  assert.deepEqual(muse.taskIds, []);
  assert.equal(muse.releaseDate.value, null);
  assert.equal(muse.releaseDate.status, 'needs-review');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.officialModelId.status, 'needs-review');
  assert.equal(muse.apiAvailable.value, null);
  assert.equal(muse.apiAvailable.status, 'needs-review');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.maxOutputTokens.value, null);
  assert.equal(muse.knowledgeCutoff.value, null);
  assert.equal(muse.contextWindow.status, 'needs-review');
  assert.equal(muse.pricing.standard.input, null);
  assert.equal(muse.pricing.standard.output, null);
  assert.equal(muse.releaseDate.sourceId, 'meta-muse-spark-1-3-release');
  assert.equal(muse.releaseDate.verifiedAt, '2026-10-09');
  assert.equal(muse.lastVerifiedAt, '2026-10-09');
});

test('the 19 historical review records retain provenance after current-to-archive lifecycle changes', () => {
  for (const slug of previouslyExpiredSlugs) {
    const model = getModelBySlug(slug) || archivedAiModels.find(record => record.slug === slug);
    assert.ok(model, `${slug} has a current or historical lifecycle record`);
    assert.ok(model.lastVerifiedAt >= reviewDate, `${slug} model review date must not be rolled back`);
    assert.ok(model.nextReviewAt > reviewDate, `${slug} next review date must be in the future`);
    assert.ok(model.reviewSourceIds?.length, `${slug} needs an explicit review-source list`);
    for (const sourceId of model.reviewSourceIds) {
      assert.ok(modelSourceById.get(sourceId)?.verifiedAt >= reviewDate, `${slug} review source ${sourceId}`);
    }
  }
  const result = checkModelFreshness(currentAiModels, { asOf: reviewDate });
  assert.equal(result.summary.staleModels, 0);
});

test('Kimi K3 publishes only repository-confirmed API, weight and context facts', () => {
  const model = getModelBySlug('kimi-k3');
  assert.equal(model.officialModelId.value, 'kimi-k3');
  assert.equal(model.apiAvailable.value, true);
  assert.equal(model.contextWindow.value, 1048576);
  assert.equal(model.parameterCount.value, 2800000000000);
  assert.equal(model.activeParameterCount.value, 104000000000);
  assert.equal(model.openWeights.value, true);
  assert.equal(model.license.value, 'Kimi K3 License');
  assert.deepEqual(model.reasoningEffortLevels.value, ['low', 'high', 'max']);
  assert.deepEqual(model.reasoningModes.value, ['thinking (always on)']);
  assert.equal(model.toolCalling.value, true);
  for (const key of ['officialModelId', 'apiAvailable', 'contextWindow', 'parameterCount',
    'activeParameterCount', 'openWeights', 'license', 'reasoningEffortLevels', 'toolCalling']) {
    assert.equal(model[key].sourceId, 'moonshot-kimi-k3-repository');
    assert.equal(model[key].verifiedAt, '2026-10-09');
    assert.ok(model[key].verificationMethod);
  }
  for (const key of ['maxOutputTokens', 'knowledgeCutoff']) {
    assert.equal(model[key].value, null);
    assert.equal(model[key].status, 'needs-review');
  }
  assert.equal(model.pricing.status, 'needs-review');
  assert.equal(model.pricing.standard.input, null);
  assert.equal(model.pricing.standard.output, null);
});

test('Llama 4 separates total parameters, active parameters, experts and download IDs', () => {
  for (const [slug, total, experts, downloadId] of [
    ['llama-4-scout', 109000000000, 16, 'Llama-4-Scout-17B-16E-Instruct'],
    ['llama-4-maverick', 400000000000, 128, 'Llama-4-Maverick-17B-128E-Instruct']
  ]) {
    const model = getModelBySlug(slug);
    assert.equal(model.parameterCount.value, total);
    assert.equal(model.parameterCount.unit, 'parameters');
    assert.equal(model.activeParameterCount.value, 17000000000);
    assert.equal(model.activeParameterCount.unit, 'parameters');
    assert.equal(model.expertCount.value, experts);
    assert.equal(model.weightDownloadId.value, downloadId);
    assert.equal(model.officialModelId.value, null);
    assert.equal(model.officialModelId.status, 'needs-review');
    assert.equal(model.apiAvailable.value, null);
    assert.equal(model.apiAvailable.status, 'needs-review');
    assert.equal(model.parameterCount.sourceId, 'meta-llama-models');
    assert.equal(model.weightDownloadId.sourceId, 'meta-llama-sku-types');
    assert.equal(model.parameterCount.verifiedAt, '2026-10-09');
  }
  assert.equal(getModelBySlug('llama-4-maverick').localDeployment.status, 'verified');
  assert.equal(getModelBySlug('llama-4-maverick').localDeployment.sourceId, 'meta-llama-models');
  assert.match(getModelBySlug('llama-4-maverick').localDeployment.value, /FP8.*H100 DGX/);
  assert.match(getModelBySlug('llama-4-maverick').localDeployment.note, /未确认.*最低/);
  assert.match(getModelBySlug('llama-4-scout').localDeployment.value, /80GB/);
});

test('newly reviewed sources are not overwritten by historical September metadata', () => {
  assert.equal(modelSourceById.get('moonshot-kimi-k3-repository').verifiedAt, '2026-10-09');
  assert.equal(modelSourceById.get('meta-llama-models').verifiedAt, '2026-10-09');
  assert.equal(modelSourceById.get('meta-llama-models').accessedAt, '2026-10-09');
  assert.equal(modelSourceById.get('meta-llama-models').updatedAt, null);
  assert.equal(modelSourceById.get('openai-gpt-5-6-sol').verifiedAt, '2026-08-05');
});

test('GPT-6.1 Sol release and reasoning settings use its own official documentation', () => {
  const sol = getModelBySlug('gpt-6-sol');
  assert.deepEqual(sol.reasoningEffortLevels.value, ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.equal(sol.releaseDate.value, '2026-09-29');
  assert.equal(sol.releaseDate.sourceId, 'openai-changelog');
  assert.equal(sol.releaseDate.verifiedAt, '2026-10-09');
  assert.match(sol.toolCalling.note, /Responses/);
  for (const slug of ['gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna']) {
    const model = getModelBySlug(slug);
    assert.equal(model.structuredOutput.value, true);
    assert.equal(model.codeExecution.value, true);
    assert.equal(model.fineTuning.value, false);
    assert.equal(model.contextWindow.verifiedAt, '2026-10-09');
  }
  assert.equal(modelSourceById.get('openai-gpt-6-1-sol').updatedAt, null);
  assert.equal(modelSourceById.get('openai-pricing-gpt-6-1-sol').updatedAt, null);
});

test('gpt-oss native tools do not imply OpenAI hosted computer-use and Batch support', () => {
  for (const slug of ['gpt-oss-120b', 'gpt-oss-20b']) {
    const model = getModelBySlug(slug);
    assert.equal(model.contextWindow.verifiedAt, '2026-10-09');
    assert.equal(model.webSearch.value, true);
    assert.equal(model.codeExecution.value, true);
    assert.equal(model.fineTuning.value, true);
    for (const key of ['fileSearch', 'computerUse', 'batchApi', 'promptCaching', 'apiAvailable']) {
      assert.equal(model[key].value, null, `${slug} ${key}`);
      assert.equal(model[key].status, 'needs-review');
    }
    assert.equal(model.pricing.standard.input, null);
  }
});

test('Fable and restricted Mythos share only explicitly documented specifications and prices', () => {
  for (const slug of ['claude-fable-5-1', 'claude-mythos-5-1']) {
    const model = getModelBySlug(slug);
    assert.equal(model.contextWindow.value, 1000000);
    assert.equal(model.maxOutputTokens.value, 128000);
    assert.equal(model.knowledgeCutoff.value, '2026-06');
    assert.equal(model.releaseDate.value, '2026-09-01');
    assert.equal(model.pricing.standard.input, 10);
    assert.equal(model.pricing.standard.output, 50);
    assert.equal(model.pricing.standard.cachedInput, 0.25);
    assert.equal(model.pricing.batch.input, 5);
    assert.equal(model.pricing.batch.output, 25);
    assert.equal(model.pricing.cacheWrites.fiveMinutes, 12.5);
    assert.equal(model.contextWindow.sourceId, `anthropic-${slug.replace('claude-', '')}`);
  }
  assert.match(getModelBySlug('claude-mythos-5-1').apiAvailable.note, /验证/);
  const haiku = getModelBySlug('claude-haiku-5-5');
  assert.equal(haiku.pricing.batch.input, 0.05);
  assert.equal(haiku.pricing.longContext.batchOutput, 1.25);
  assert.equal(haiku.pricing.longContext.threshold, 100000);
  assert.equal(getModelBySlug('claude-opus-5-5').pricing.priority.input, 8);
});
