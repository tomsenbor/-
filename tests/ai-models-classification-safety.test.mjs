import assert from 'node:assert/strict';
import test from 'node:test';

import { currentAiModels, getModelBySlug, getModelDataStats, modelRoutes } from '../src/lib/model-data.mjs';
import { filterModels, formatModelFact, searchModels } from '../src/lib/model-explorer.mjs';

const accessRecords = [
  ['deepseek-v4-pro', ['DeepSeek official API'], 'deepseek-v4-pricing', 'cross-checked'],
  ['mistral-medium-3-5', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['mistral-small-4', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['mistral-large-3', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['ministral-3-14b', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['ministral-3-8b', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['ministral-3-3b', ['Mistral API', 'self-hosted'], 'mistral-selection-guide', 'manual'],
  ['codestral-25-08', ['Mistral API'], 'mistral-selection-guide', 'manual']
];

test('unread Muse capability labels cannot enter task, type or preview filters', () => {
  for (const taskId of ['reasoning', 'coding', 'multimodal']) {
    assert.equal(filterModels(currentAiModels, { taskId }).some(model => model.slug === 'muse-spark'), false);
  }
  assert.equal(filterModels(currentAiModels, { type: '推理 / 原生多模态' }).some(model => model.slug === 'muse-spark'), false);
  assert.equal(filterModels(currentAiModels, { lifecycleStatus: 'preview' }).some(model => model.slug === 'muse-spark'), false);
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.classificationStatus, 'needs-review');
  assert.equal(muse.type, '待复核');
  assert.deepEqual(muse.taskIds, []);
  assert.equal(muse.lifecycleStatus, 'needs-review');
  assert.equal(muse.releaseChannel, 'needs-review');
});

test('pending Muse remains a named directory record discoverable by vendor and family', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  assert.equal(muse.displayName, 'Muse Spark 1.3');
  assert.equal(muse.version, '1.3');
  for (const query of ['Muse', 'Meta', 'Muse Spark 1.3']) {
    assert.ok(searchModels(currentAiModels, query).some(model => model.slug === 'muse-spark'));
  }
  assert.ok(filterModels(currentAiModels, { vendorId: 'meta' }).some(model => model.slug === 'muse-spark'));
  assert.deepEqual(filterModels(currentAiModels, { family: 'Muse' }).map(model => model.slug), ['muse-spark']);
  assert.ok(modelRoutes.includes('/ai-models/muse-spark'));
});

test('historical access and deployment methods are not rendered as verified regions', () => {
  for (const [slug] of accessRecords) {
    const model = getModelBySlug(slug);
    assert.equal(model.regions.value, null, `${slug} must not present access methods as a region`);
    assert.equal(model.regions.status, 'needs-review');
    assert.equal(formatModelFact(model.regions), '待复核');
    assert.match(model.regions.note, /访问.*部署.*不是.*地区/);
  }
});

test('access-method migration retains original values, sources and historical review dates', () => {
  for (const [slug, values, sourceId, verificationMethod] of accessRecords) {
    const model = getModelBySlug(slug);
    assert.ok(model.accessMethods, `${slug} must retain access-method provenance`);
    assert.deepEqual(model.accessMethods.value, values, `${slug} access evidence must remain available`);
    assert.equal(model.accessMethods.status, 'verified');
    assert.equal(model.accessMethods.sourceId, sourceId);
    assert.equal(model.accessMethods.verifiedAt, '2026-08-05');
    assert.equal(model.accessMethods.verificationMethod, verificationMethod);
    assert.equal(model.regions.sourceId, sourceId);
    assert.equal(model.regions.verifiedAt, '2026-08-05');
    assert.ok(model.sourceIds.includes(sourceId));
    assert.ok(model.sources.some(source => source.id === sourceId));
  }
});

test('classification correction keeps the full catalog and preserves confirmed price coverage', () => {
  const stats = getModelDataStats(undefined, undefined, { asOf: '2026-10-09' });
  assert.equal(currentAiModels.length, 34);
  assert.equal(modelRoutes.length, 34);
  assert.equal(new Set(modelRoutes).size, 34);
  assert.deepEqual(modelRoutes, currentAiModels.map(model => `/ai-models/${model.slug}`));
  assert.equal(stats.vendorCount, 10);
  assert.equal(stats.familyCount, 20);
  assert.equal(stats.apiModelCount, 29);
  assert.equal(stats.openWeightModelCount, 13);
  assert.equal(stats.priceCompleteModelCount, 28);
  assert.equal(stats.previewModelCount, 3);
  assert.equal(stats.sourceCount, 147);
  assert.equal(stats.verifiedFieldCount, 645);
  assert.equal(stats.officialUnpublishedFieldCount, 276);
  assert.equal(stats.pendingReviewFieldCount, 94);
  assert.equal(stats.staleFieldCount, 287);
  assert.equal(stats.updatedAt, '2026-10-09');
});
