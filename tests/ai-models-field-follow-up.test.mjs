import assert from 'node:assert/strict';
import test from 'node:test';

import { currentAiModels, getModelBySlug, getModelDataStats, modelRoutes } from '../src/lib/model-data.mjs';
import { isAllowedOfficialSource, modelSourceById } from '../src/lib/model-sources.mjs';

const reviewed = (slug, field, value, sourceId) => {
  const fact = getModelBySlug(slug)[field];
  assert.deepEqual(fact.value, value, `${slug}.${field}`);
  assert.equal(fact.status, 'verified');
  assert.equal(fact.sourceId, sourceId);
  assert.equal(fact.verifiedAt, '2026-10-09');
  assert.ok(['manual', 'cross-checked'].includes(fact.verificationMethod));
  const source = modelSourceById.get(sourceId);
  assert.ok(source && isAllowedOfficialSource(source.url));
  assert.equal(source.verificationStatus, 'verified');
};

test('gpt-oss release dates and native reasoning use explicit official publication evidence', () => {
  for (const slug of ['gpt-oss-120b', 'gpt-oss-20b']) {
    reviewed(slug, 'releaseDate', '2025-08-05', 'openai-gpt-oss-release');
    reviewed(slug, 'reasoningModes', ['reasoning'], 'openai-gpt-oss-release');
    assert.equal(getModelBySlug(slug).apiAvailable.status, 'needs-review');
    assert.equal(getModelBySlug(slug).batchApi.status, 'needs-review');
  }
  assert.match(getModelBySlug('gpt-oss-20b').localDeployment.value, /16\s?GB/);
});

test('Sol data-residency regions do not imply worldwide availability', () => {
  reviewed('gpt-6-sol', 'regions', ['US', 'EU'], 'openai-data-controls');
  assert.match(getModelBySlug('gpt-6-sol').regions.note, /数据驻留/);
});

test('Claude effort and explicitly compatible tools are verified for each current model', () => {
  for (const model of currentAiModels.filter(item => item.vendorSlug === 'anthropic')) {
    reviewed(model.slug, 'reasoningEffortLevels', ['low', 'medium', 'high', 'xhigh', 'max'], 'anthropic-effort');
    for (const [field, sourceId] of [['structuredOutput', 'anthropic-structured-outputs'],
      ['computerUse', 'anthropic-computer-use-tool'], ['codeExecution', 'anthropic-code-execution-tool']]) {
      reviewed(model.slug, field, true, sourceId);
    }
    reviewed(model.slug, 'fineTuning', false, 'anthropic-glossary');
    assert.match(model.fineTuning.note, /Claude API/);
    for (const field of ['deprecationDate', 'shutdownDate']) {
      assert.equal(model[field].value, null);
      assert.equal(model[field].verifiedAt, '2026-10-09');
      assert.equal(model[field].sourceId, 'anthropic-deprecations');
    }
  }
});

test('Llama weight availability does not certify native hosted tools or a hosted API ID', () => {
  for (const slug of ['llama-4-scout', 'llama-4-maverick']) {
    const model = getModelBySlug(slug);
    for (const field of ['functionCalling', 'toolCalling', 'structuredOutput']) {
      assert.equal(model[field].value, null);
      assert.equal(model[field].status, 'needs-review');
      assert.equal(model[field].sourceId, 'meta-llama-models');
    }
    assert.equal(model.officialModelId.status, 'needs-review');
    assert.equal(model.apiAvailable.status, 'needs-review');
    reviewed(slug, 'fineTuning', true, 'meta-llama-models');
  }
  assert.equal(getModelBySlug('llama-4-maverick').localDeployment.status, 'verified');
  assert.match(getModelBySlug('llama-4-maverick').localDeployment.value, /FP8.*H100 DGX/);
});

test('Qwen release dates use the official release table instead of snapshot IDs', () => {
  for (const [slug, date] of [['qwen3-8-max', '2026-08-02'], ['qwen3-8-flash', '2026-08-26'],
    ['qwen3-7-plus', '2026-06-01']]) {
    reviewed(slug, 'releaseDate', date, 'alibaba-model-releases');
    reviewed(slug, 'fileSearch', true, 'alibaba-file-search');
    reviewed(slug, 'codeExecution', true, 'alibaba-code-interpreter');
    assert.match(getModelBySlug(slug).codeExecution.note, /Responses/);
  }
  for (const slug of ['qwen3-8-max', 'qwen3-8-flash']) {
    reviewed(slug, 'reasoningEffortLevels', ['low', 'medium', 'xhigh'], 'alibaba-chat-completions');
  }
  assert.equal(getModelBySlug('qwen3-7-plus').reasoningEffortLevels.status, 'needs-review');
});

test('DeepSeek Flash open-weight status comes from the official release and not hosted API assumptions', () => {
  reviewed('deepseek-v4-1-flash', 'openWeights', true, 'deepseek-v4-1-flash-release-zh');
  assert.equal(getModelBySlug('deepseek-v4-1-flash').localDeployment.status, 'verified');
  assert.match(getModelBySlug('deepseek-v4-1-flash').localDeployment.note, /最低/);
  assert.equal(getModelBySlug('deepseek-v4-pro').lifecycleStatus, 'stable');
  reviewed('deepseek-v4-pro', 'webAvailable', true, 'deepseek-changelog');
  for (const slug of ['deepseek-v4-pro', 'deepseek-v4-1-flash']) {
    for (const field of ['webSearch', 'fileSearch', 'computerUse', 'codeExecution']) {
      reviewed(slug, field, false, 'deepseek-responses-api');
      assert.match(getModelBySlug(slug)[field].note, /内置.*function/);
    }
  }
});

test('Kimi product facts and GLM tools do not inherit unrelated gateway prices or weight claims', () => {
  reviewed('kimi-k3', 'releaseDate', '2026-07-16', 'moonshot-kimi-k3');
  reviewed('kimi-k3', 'webAvailable', true, 'moonshot-kimi-k3');
  reviewed('kimi-k3', 'positioning', '长程编程、知识工作和深度推理', 'moonshot-kimi-k3');
  assert.equal(getModelBySlug('kimi-k3').pricing.status, 'needs-review');
  assert.equal(getModelBySlug('kimi-k3').pricing.standard.input, null);
  for (const field of ['functionCalling', 'toolCalling', 'structuredOutput']) {
    reviewed('glm-5-3', field, true, 'zhipu-glm-5-3');
  }
  reviewed('glm-5-3-flash', 'toolCalling', true, 'zhipu-glm-5-3-flash');
  assert.equal(getModelBySlug('glm-5-3-flash').openWeights.status, 'needs-review');
  for (const slug of ['glm-5-3', 'glm-5-3-flash']) {
    assert.equal(getModelBySlug(slug).contextWindow.status, 'needs-review');
    assert.equal(getModelBySlug(slug).maxOutputTokens.status, 'needs-review');
    assert.equal(getModelBySlug(slug).batchApi.status, 'needs-review');
  }
});

test('Google tuning is explicitly limited to Gemini API and AI Studio', () => {
  for (const model of currentAiModels.filter(item => item.vendorSlug === 'google')) {
    reviewed(model.slug, 'fineTuning', false, 'google-model-tuning');
    assert.match(model.fineTuning.note, /Gemini API.*AI Studio/);
    const cloudSource = model.slug === 'gemini-3-1-pro-preview' ? 'google-cloud-gemini-3-1-pro'
      : `google-cloud-${model.slug}`;
    assert.equal(model.regions.sourceId, cloudSource);
    assert.match(model.regions.note, /Enterprise Agent Platform/);
    assert.equal(model.webAvailable.value, true);
    assert.match(model.webAvailable.note, /AI Studio/);
  }
  reviewed('gemini-3-1-pro-preview', 'knowledgeCutoff', '2025-01', 'google-gemini-3');
  assert.equal(getModelBySlug('gemini-3-1-pro-preview').computerUse.status, 'needs-review');
});

test('Mistral agent tools and native thinking keep platform and model-variant limits', () => {
  for (const slug of ['mistral-large-4', 'mistral-medium-3-5', 'mistral-small-4', 'mistral-large-3']) {
    for (const field of ['webSearch', 'fileSearch', 'codeExecution']) {
      reviewed(slug, field, true, 'mistral-agent-tools');
      assert.match(getModelBySlug(slug)[field].note, /Agents.*Conversations/);
    }
  }
  for (const slug of ['mistral-medium-3-5', 'mistral-small-4']) {
    reviewed(slug, 'reasoningEffortLevels', ['none', 'high'], 'mistral-reasoning');
    reviewed(slug, 'reasoningModes', ['thinking', 'minimal-thinking'], 'mistral-reasoning');
  }
  for (const [slug, count] of [['ministral-3-14b', 14000000000], ['ministral-3-8b', 8000000000],
    ['ministral-3-3b', 3000000000]]) {
    reviewed(slug, 'parameterCount', count, 'mistral-3-release');
    assert.equal(getModelBySlug(slug).activeParameterCount.status, 'needs-review');
  }
  assert.equal(getModelBySlug('codestral-25-08').localDeployment.status, 'verified');
  assert.equal(getModelBySlug('codestral-25-08').openWeights.status, 'needs-review');
  assert.equal(getModelBySlug('mistral-small-4').activeParameterCount.status, 'needs-review');
  assert.match(getModelBySlug('mistral-small-4').activeParameterCount.note, /6\.5B.*6B/);
});

test('Grok unlimited output is explanatory data, not an invented numeric token cap', () => {
  reviewed('grok-4-7', 'releaseDate', '2026-09-21', 'xai-release-notes');
  const output = getModelBySlug('grok-4-7').maxOutputTokens;
  assert.equal(output.value, null);
  assert.equal(output.status, 'not-applicable');
  assert.match(output.note, /无独立文本输出上限/);
  assert.equal(output.sourceId, 'xai-release-notes');
});

test('unread Muse facts and unresolved unknowns are not upgraded to clear audit warnings', () => {
  const muse = getModelBySlug('muse-spark');
  for (const field of ['officialModelId', 'contextWindow', 'pricing', 'apiAvailable']) {
    assert.equal(muse[field].status, 'needs-review');
  }
  assert.equal(getModelBySlug('gpt-6-astra').parameterCount.verifiedAt, '2026-08-05');
  assert.equal(getModelBySlug('gpt-oss-120b').promptCaching.status, 'needs-review');
  assert.equal(getModelDataStats().currentModelCount, 34);
  assert.equal(getModelDataStats().vendorCount, 10);
  assert.equal(modelRoutes.length, 34);
  assert.equal(modelRoutes.includes('/ai-models/compare'), false);
});

test('successive same-day field reviews retain all source references in the review record', () => {
  for (const model of currentAiModels) {
    for (const [field, fact] of Object.entries(model)) {
      if (fact?.verifiedAt === '2026-10-09' && fact.sourceId && 'status' in fact) {
        assert.ok(model.reviewSourceIds.includes(fact.sourceId), `${model.slug}.${field}: ${fact.sourceId}`);
        assert.ok(model.sources.some(source => source.id === fact.sourceId));
      }
    }
  }
});

test('Mistral refreshed modalities distinguish exact current model lines', () => {
  reviewed('mistral-medium-3-5', 'outputModalities', ['text'], 'mistral-medium-3-5-release');
  reviewed('mistral-small-4', 'inputModalities', ['text', 'image'], 'mistral-small-4-release');
  reviewed('mistral-small-4', 'outputModalities', ['text'], 'mistral-small-4-release');
  for (const slug of ['mistral-large-3', 'ministral-3-14b', 'ministral-3-8b', 'ministral-3-3b']) {
    reviewed(slug, 'inputModalities', ['text', 'image'], 'mistral-3-release');
  }
  reviewed('mistral-large-3', 'outputModalities', ['text'], 'mistral-3-release');
});
