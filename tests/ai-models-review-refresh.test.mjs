import assert from 'node:assert/strict';
import test from 'node:test';

import { currentAiModels, getModelBySlug } from '../src/lib/model-data.mjs';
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
  assert.equal(getModelBySlug('claude-opus-5-5').name, 'Claude Opus 5');
  assert.equal(getModelBySlug('claude-opus-5-5').officialModelId.value, 'claude-opus-5');
  assert.equal(getModelBySlug('claude-fable-5-1').name, 'Claude Fable 5');
  assert.equal(getModelBySlug('claude-fable-5-1').officialModelId.value, 'claude-fable-5');
  assert.equal(getModelBySlug('claude-mythos-5-1').name, 'Claude Mythos 5');
  assert.equal(getModelBySlug('claude-mythos-5-1').officialModelId.value, 'claude-mythos-5');
  assert.equal(getModelBySlug('claude-haiku-4-5').officialModelId, 'claude-haiku-4-5-20251001');
  assert.equal(modelSourceById.get('anthropic-deprecations').verifiedAt, reviewDate);
});

test('Muse Spark record follows Meta official 1.3 public-preview status without inventing an API ID', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  assert.equal(muse.version, '1.3');
  assert.equal(muse.lifecycleStatus, 'preview');
  assert.equal(muse.releaseDate.value, '2026-09-02');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.officialModelId.status, 'official-unpublished');
  assert.equal(muse.apiAvailable.value, true);
  assert.equal(muse.apiAvailable.status, 'verified');
  assert.equal(muse.officialModelId.value, null);
  assert.equal(muse.maxOutputTokens.value, null);
  assert.equal(muse.knowledgeCutoff.value, null);
  assert.equal(muse.pricing.standard.input, null);
  assert.equal(muse.pricing.standard.output, null);
  assert.equal(muse.releaseDate.sourceId, 'meta-muse-spark-1-3-release');
  assert.equal(muse.releaseDate.verifiedAt, reviewDate);
  assert.equal(muse.lastVerifiedAt, reviewDate);
});

test('all 19 previously expired records and their official sources carry the fresh review date', () => {
  for (const slug of previouslyExpiredSlugs) {
    const model = getModelBySlug(slug);
    assert.ok(model, `${slug} remains in the current directory`);
    assert.equal(model.lastVerifiedAt, reviewDate, `${slug} model review date`);
    assert.ok(model.nextReviewAt > reviewDate, `${slug} next review date must be in the future`);
    assert.ok(model.reviewSourceIds?.length, `${slug} needs an explicit review-source list`);
    for (const sourceId of model.reviewSourceIds) {
      assert.equal(modelSourceById.get(sourceId)?.verifiedAt, reviewDate, `${slug} review source ${sourceId}`);
    }
  }
  const result = checkModelFreshness(currentAiModels, { asOf: reviewDate });
  assert.equal(result.summary.staleModels, 0);
});
