import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import * as explorer from '../src/lib/model-explorer.mjs';
import { getModelBySlug } from '../src/lib/model-data.mjs';

const asOf = '2026-10-09';
const fact = { value: 128000, unit: 'tokens', status: 'verified', sourceId: 'official-model', verifiedAt: '2026-08-05', verificationMethod: 'manual' };
const pricing = {
  status: 'verified', currency: 'USD', billingUnit: '1M tokens', sourceId: 'official-price',
  verifiedAt: asOf, verificationMethod: 'manual', region: 'global',
  standard: { input: 1.32, cachedInput: 0.044, output: 3.96 },
  batch: { input: null, output: null },
  longContext: { threshold: null, input: null, cachedInput: null, output: null },
  priority: { input: null, output: null }
};

test('historically verified facts expose overdue status without changing the recorded evidence', () => {
  assert.equal(typeof explorer.getModelFactReview, 'function');
  const original = structuredClone(fact);
  const review = explorer.getModelFactReview(fact, 'contextWindow', { asOf });
  assert.equal(review.status, 'overdue');
  assert.match(review.label, /超期.*待复核/);
  assert.equal(review.verifiedAt, '2026-08-05');
  assert.equal(review.sourceId, 'official-model');
  assert.equal(explorer.formatModelFact(fact), '128K tokens');
  assert.deepEqual(fact, original);
});

test('presentation uses the existing 7, 14 and 30 day review periods, with inclusive boundary', () => {
  assert.equal(typeof explorer.getModelFactReview, 'function');
  for (const [field, currentDate, overdueDate] of [
    ['officialModelId', '2026-10-02', '2026-10-01'],
    ['contextWindow', '2026-09-25', '2026-09-24'],
    ['knowledgeCutoff', '2026-09-09', '2026-09-08']
  ]) {
    assert.equal(explorer.getModelFactReview({ ...fact, verifiedAt: currentDate }, field, { asOf }).status, 'verified');
    assert.equal(explorer.getModelFactReview({ ...fact, verifiedAt: overdueDate }, field, { asOf }).status, 'overdue');
  }
  assert.equal(explorer.getModelFactReview({ ...fact, status: 'not-applicable', value: null }, 'contextWindow', { asOf }).status, 'not-applicable');
});

test('missing price tiers do not inherit verified status from standard prices', () => {
  assert.equal(typeof explorer.getPricingTierReview, 'function');
  const original = structuredClone(pricing);
  assert.equal(explorer.getPricingTierReview(pricing, 'standard', { asOf }).status, 'verified');
  assert.equal(explorer.getPricingTierReview(pricing, 'cachedInput', { asOf }).status, 'verified');
  for (const tier of ['batch', 'longContext', 'priority', 'cacheWrites', 'explicitCaching']) {
    const review = explorer.getPricingTierReview(pricing, tier, { asOf });
    assert.equal(review.status, 'needs-review', tier);
    assert.match(review.label, /待复核/);
  }
  assert.deepEqual(pricing, original);
});

test('price tier evidence requires complete values, accepts published zero, and retains its own date', () => {
  assert.equal(typeof explorer.getPricingTierReview, 'function');
  const partial = { ...pricing, batch: { input: 0, output: null } };
  assert.equal(explorer.getPricingTierReview(partial, 'batch', { asOf }).status, 'needs-review');
  const complete = { ...pricing, batch: { input: 0, output: 0 } };
  assert.equal(explorer.getPricingTierReview(complete, 'batch', { asOf }).status, 'verified');
  const old = { ...complete, verifiedAt: '2026-10-01' };
  const review = explorer.getPricingTierReview(old, 'batch', { asOf });
  assert.equal(review.status, 'overdue');
  assert.equal(review.verifiedAt, '2026-10-01');
  assert.equal(explorer.getPricingTierReview({ ...complete, sourceId: null }, 'batch', { asOf }).status, 'needs-review');
});

test('unpublished and non-applicable price tiers keep their explicit state', () => {
  assert.equal(typeof explorer.getPricingTierReview, 'function');
  for (const status of ['unpublished', 'official-unpublished', 'not-applicable']) {
    const review = explorer.getPricingTierReview({ ...pricing, status }, 'batch', { asOf });
    assert.equal(review.recordedStatus, status);
    assert.notEqual(review.status, 'verified');
  }
});

test('a missing cached fee cannot be labeled verified inside a long-context or variant row', () => {
  const incomplete = { ...pricing, standard: { ...pricing.standard, cachedInput: null }, longContext: { threshold: 128000, input: 2, output: 4, cachedInput: null } };
  assert.equal(explorer.getPricingTierReview(incomplete, 'longContext', { asOf }).status, 'needs-review');
  assert.equal(explorer.getPricingTierReview(incomplete, 'variant', { asOf }).status, 'needs-review');
  assert.equal(explorer.getPricingTierReview(pricing, 'variant', { asOf }).status, 'verified');
});

test('model review summary counts actual field dates rather than the refreshed model date', () => {
  assert.equal(typeof explorer.getModelReviewSummary, 'function');
  const model = {
    lastVerifiedAt: asOf,
    contextWindow: fact,
    knowledgeCutoff: { ...fact, value: null, status: 'needs-review', verifiedAt: asOf },
    pricing: { ...pricing, verifiedAt: '2026-10-01', variants: [] }
  };
  const summary = explorer.getModelReviewSummary(model, { asOf });
  assert.equal(summary.overdueCount, 2);
  assert.equal(summary.pendingCount, 1);
  assert.match(summary.label, /^字段记录：/);
  assert.match(summary.label, /2 项超期/);
  assert.match(summary.label, /1 项待复核/);
});

test('pending classification fails closed even if stale task IDs are supplied', () => {
  const model = { ...getModelBySlug('muse-spark'), taskIds: ['reasoning'], type: '推理 / 原生多模态', lifecycleStatus: 'preview', classificationStatus: 'needs-review' };
  assert.deepEqual(explorer.filterModels([model], { taskId: 'reasoning' }), []);
  assert.deepEqual(explorer.filterModels([model], { type: '推理 / 原生多模态' }), []);
  assert.deepEqual(explorer.filterModels([model], { lifecycleStatus: 'preview' }), []);
  assert.equal(explorer.getTaskSummaries([model], [{ id: 'reasoning', name: '推理推荐' }])[0].modelCount, 0);
  assert.equal(explorer.getLifecycleLabel('needs-review'), '待复核');
});

test('detail page consumes field-level review status and explicit price tiers', async () => {
  const page = await readFile(new URL('../src/app/ai-models/[slug]/page.js', import.meta.url), 'utf8');
  assert.match(page, /getModelFactReview\(fact, field/);
  assert.match(page, /getPricingTierReview\(pricing, tier/);
  for (const tier of ['standard', 'cachedInput', 'batch', 'longContext', 'priority']) {
    assert.ok(page.includes(`tier="${tier}"`), `missing explicit ${tier} review`);
  }
  assert.match(page, /model\.accessMethods/);
  assert.match(page, /访问与部署方式/);
});

test('card and table expose field review summaries next to the model-level date', async () => {
  const database = await readFile(new URL('../src/components/ModelDatabase.jsx', import.meta.url), 'utf8');
  assert.match(database, /getModelReviewSummary/);
  assert.ok((database.match(/reviewSummary\.label/g) || []).length >= 2);
});

test('static and hydrated card summaries use the same server-provided review date', async () => {
  const [page, explorerPage, database] = await Promise.all([
    readFile(new URL('../src/app/ai-models/page.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/ModelExplorer.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/ModelDatabase.jsx', import.meta.url), 'utf8')
  ]);
  assert.match(page, /reviewAsOf=\{reviewAsOf\}/);
  assert.match(explorerPage, /reviewAsOf=\{reviewAsOf\}/);
  assert.ok((database.match(/getModelReviewSummary\(model, \{ asOf: reviewAsOf \}\)/g) || []).length >= 2);
});
