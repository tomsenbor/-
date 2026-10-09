import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  archivedAiModels,
  currentAiModels,
  getModelDataStats,
  getModelBySlug,
  modelRoutes
} from '../src/lib/model-data.mjs';
import { filterModels, getVendorSummaries, searchModels } from '../src/lib/model-explorer.mjs';
import { modelTasks, modelVendors } from '../src/lib/model-content.mjs';
import { modelSourceById } from '../src/lib/model-sources.mjs';

const expectedCurrentSlugs = [
  'gpt-6-astra',
  'gpt-6-sol',
  'gpt-6-luna',
  'claude-opus-5-5',
  'claude-fable-5-1',
  'claude-mythos-5-1',
  'claude-sonnet-5-5',
  'claude-haiku-5-5',
  'gemini-3-8-flash',
  'deepseek-v4-1-flash',
  'qwen3-8-max',
  'qwen3-8-flash',
  'muse-spark',
  'mistral-large-4',
  'grok-4-7',
  'glm-5-3',
  'glm-5-3-flash',
  'gpt-oss-120b',
  'gpt-oss-20b',
  'gemini-3-1-pro-preview',
  'gemini-3-5-flash-lite',
  'deepseek-v4-pro',
  'qwen3-7-plus',
  'llama-4-scout',
  'llama-4-maverick',
  'grok-build-0-1',
  'mistral-medium-3-5',
  'mistral-small-4',
  'mistral-large-3',
  'ministral-3-14b',
  'ministral-3-8b',
  'ministral-3-3b',
  'codestral-25-08',
  'kimi-k3'
];

const removedSlugs = [
  'gemini-3-5-flash',
  'gemini-3-1-flash-lite',
  'qwen3-5-omni-plus',
  'grok-4-3',
  'codestral-25-01',
  'kimi-k2-5',
  'kimi-k2-instruct',
  'glm-5-turbo',
  'gpt-4o',
  'claude-sonnet-4',
  'deepseek-chat',
  'gpt-5-6-sol', 'gpt-5-6-terra', 'gpt-5-6-luna', 'claude-opus-4-8',
  'gemini-3-6-flash', 'deepseek-v4-flash', 'qwen3-7-max',
  'gpt-5-3-codex', 'claude-sonnet-5', 'claude-haiku-4-5',
  'qwen3-6-flash', 'grok-4-5', 'glm-5-2', 'glm-5v-turbo'
];

test('currentModels preserves the latest catalog and explicitly isolates pending classification', () => {
  assert.deepEqual(currentAiModels.map((model) => model.slug), expectedCurrentSlugs);
  assert.ok(currentAiModels.every((model) => ['stable', 'preview', 'open-weight', 'current'].includes(model.lifecycleStatus)
    || model.lifecycleStatus === 'needs-review' && model.classificationStatus === 'needs-review' && model.taskIds.length === 0));
  assert.deepEqual(currentAiModels.filter(model => model.lifecycleStatus === 'needs-review').map(model => model.slug), ['muse-spark']);
  assert.ok(currentAiModels.every((model) => (
    typeof model.officialModelId === 'string'
      ? model.officialModelId.trim().length > 0
      : ['unpublished', 'official-unpublished', 'needs-review'].includes(model.officialModelId?.status) && model.officialModelId.value === null
        && Boolean(model.officialModelId.sourceId && model.officialModelId.verifiedAt)
        || model.officialModelId?.status === 'verified' && Boolean(model.officialModelId.value && model.officialModelId.sourceId && model.officialModelId.verifiedAt)
  )));
});

test('Kimi K3 is a current web and API product with repository-confirmed identity, not invented prices', () => {
  const kimi = getModelBySlug('kimi-k3');
  assert.ok(kimi);
  assert.equal(kimi.vendorSlug, 'moonshot-ai');
  assert.equal(kimi.displayName, 'Kimi K3');
  assert.equal(kimi.familySlug, 'kimi');
  assert.equal(kimi.lifecycleStatus, 'stable');
  assert.equal(kimi.releaseChannel, 'official-product');
  assert.equal(kimi.officialModelId.value, 'kimi-k3');
  assert.equal(kimi.officialModelId.status, 'verified');
  assert.equal(kimi.apiAvailable.status, 'verified');
  assert.equal(kimi.apiAvailable.value, true);
  assert.equal(kimi.webAvailable.value, true);
  assert.equal(kimi.pricing.status, 'needs-review');
  assert.deepEqual(kimi.pricing.standard, { input: null, cachedInput: null, output: null });
  assert.equal(kimi.maxOutputTokens.value, null);
  assert.equal(kimi.knowledgeCutoff.value, null);
  assert.doesNotMatch(modelVendors.find((vendor) => vendor.id === 'moonshot-ai').positioning, /开放权重/);
  assert.equal(modelSourceById.get('moonshot-kimi-k3').crossChecked, true);
  assert.match(modelSourceById.get('moonshot-kimi-k3').reviewNote, /仓库身份交叉/);
});

test('Kimi K3 exact product facts carry field-level official provenance', () => {
  const kimi = getModelBySlug('kimi-k3');
  for (const field of ['positioning', 'releaseDate', 'webAvailable']) {
    const fact = kimi[field];
    assert.equal(fact.status, 'verified', `kimi-k3.${field} must be verified`);
    assert.equal(fact.sourceId, 'moonshot-kimi-k3');
    assert.equal(fact.verifiedAt, '2026-10-09');
    assert.equal(fact.verificationMethod, 'manual');
  }
  for (const field of ['contextWindow', 'inputModalities', 'parameterCount']) {
    assert.equal(kimi[field].status, 'verified');
    assert.equal(kimi[field].sourceId, 'moonshot-kimi-k3-repository');
    assert.equal(kimi[field].verifiedAt, '2026-10-09');
    assert.equal(kimi[field].verificationMethod, 'manual');
  }
});

test('each current product line appears once and carries explicit provenance', () => {
  const productLines = currentAiModels.map((model) => `${model.vendorSlug}:${model.productLine}`);
  assert.equal(new Set(productLines).size, currentAiModels.length);
  assert.ok(currentAiModels.every((model) => model.sourceIds.length > 0));
});

test('aliases, snapshots and archived records never generate canonical detail routes', () => {
  const currentRoutes = currentAiModels.map((model) => `/ai-models/${model.slug}`);
  assert.deepEqual(modelRoutes, currentRoutes);
  for (const model of currentAiModels) {
    for (const alias of model.officialAliases.filter((value) => value !== model.slug)) {
      assert.ok(!modelRoutes.includes(`/ai-models/${alias}`));
    }
    for (const snapshot of model.snapshotIds) assert.ok(!modelRoutes.includes(`/ai-models/${snapshot}`));
  }
  for (const slug of removedSlugs) {
    assert.ok(!modelRoutes.includes(`/ai-models/${slug}`), `${slug} must not have a route`);
    assert.equal(getModelBySlug(slug), undefined, `${slug} must not resolve as a current detail`);
  }
  assert.ok(archivedAiModels.some((model) => model.slug === 'gpt-4o'));
});

test('Gemini Pro remains an explicitly dated preview, not stable or GA', () => {
  const preview = getModelBySlug('gemini-3-1-pro-preview');
  assert.equal(preview.lifecycleStatus, 'preview');
  assert.equal(preview.releaseChannel, 'preview');
  assert.equal(preview.releaseDate.value, '2026-02-19');
  assert.equal(preview.releaseDate.status, 'verified');
});

test('search and vendor counts are derived exclusively from currentModels', () => {
  assert.equal(searchModels(currentAiModels, '', { vendors: modelVendors, tasks: modelTasks }).length, expectedCurrentSlugs.length);
  assert.equal(searchModels(currentAiModels, 'Grok 4.3', { vendors: modelVendors, tasks: modelTasks }).length, 0);
  const summaries = getVendorSummaries(currentAiModels, modelVendors);
  assert.equal(summaries.reduce((total, vendor) => total + vendor.modelCount, 0), expectedCurrentSlugs.length);
  assert.equal(summaries.find((vendor) => vendor.id === 'moonshot-ai').modelCount, 1);
});

test('Kimi K3 participates in product and verified API availability filters', () => {
  assert.deepEqual(filterModels(currentAiModels, { vendorId: 'moonshot-ai' }).map((model) => model.slug), ['kimi-k3']);
  assert.deepEqual(filterModels(currentAiModels, { family: 'Kimi' }).map((model) => model.slug), ['kimi-k3']);
  assert.ok(filterModels(currentAiModels, { modality: 'image' }).some((model) => model.slug === 'kimi-k3'));
  assert.ok(filterModels(currentAiModels, { taskId: 'multimodal' }).some((model) => model.slug === 'kimi-k3'));
  assert.ok(filterModels(currentAiModels, { apiAvailability: 'true' }).some((model) => model.slug === 'kimi-k3'));
});

test('catalog transparency statistics are derived from current models only', () => {
  const stats = getModelDataStats();
  assert.equal(stats.currentModelCount, currentAiModels.length);
  assert.equal(stats.vendorCount, new Set(currentAiModels.map((model) => model.vendorSlug)).size);
  assert.equal(stats.familyCount, new Set(currentAiModels.map((model) => model.familySlug)).size);
  assert.equal(stats.apiModelCount, currentAiModels.filter((model) => model.apiAvailable.value === true).length);
  assert.equal(stats.openWeightModelCount, currentAiModels.filter((model) => model.openWeights.value === true).length);
  assert.equal(stats.previewModelCount, currentAiModels.filter((model) => model.releaseChannel === 'preview').length);
  assert.equal(stats.sitemapUrlCount, modelRoutes.length + 1);
  assert.equal(stats.currentModelCount, expectedCurrentSlugs.length);
  assert.equal(stats.vendorCount, 10);
  assert.equal(stats.sitemapUrlCount, expectedCurrentSlugs.length + 1);
});

test('deprecated Codex leaves the current catalog with dated official retirement evidence', () => {
  assert.equal(getModelBySlug('gpt-5-3-codex'), undefined);
  const archived = archivedAiModels.find(model => model.slug === 'gpt-5-3-codex');
  assert.ok(archived);
  assert.equal(archived.lifecycleStatus, 'deprecated');
  assert.equal(archived.deprecationDate.value, '2026-10-01');
  assert.equal(archived.shutdownDate.value, '2027-04-01');
  for (const field of ['deprecationDate', 'shutdownDate', 'officialReplacementModelId']) {
    assert.equal(archived[field].status, 'verified');
    assert.equal(archived[field].sourceId, 'openai-deprecations');
    assert.equal(archived[field].verifiedAt, '2026-10-09');
  }
});

test('legacy Claude models leave recommendations without being falsely marked shutdown', () => {
  for (const [slug, replacement] of [['claude-sonnet-5', 'claude-sonnet-5-5'],
    ['claude-haiku-4-5', 'claude-haiku-5-5']]) {
    assert.equal(getModelBySlug(slug), undefined);
    const archived = archivedAiModels.find(model => model.slug === slug);
    assert.ok(archived);
    assert.equal(archived.catalogStatus, 'legacy');
    assert.equal(archived.lifecycleStatus, 'stable');
    assert.equal(archived.apiAvailable.value, true);
    assert.equal(archived.apiAvailable.verifiedAt, '2026-10-09');
    assert.equal(archived.shutdownDate.value, null);
    assert.equal(archived.replacementModelSlug, replacement);
    assert.match(archived.exclusionReason, /Active.*Legacy|Legacy.*Active/);
  }
});

test('GA DeepSeek Pro is restored without a conflicting archive entry', () => {
  const pro = getModelBySlug('deepseek-v4-pro');
  assert.ok(pro);
  assert.equal(pro.lifecycleStatus, 'stable');
  assert.equal(pro.releaseChannel, 'stable');
  assert.ok(pro.sourceIds.includes('deepseek-changelog'));
  assert.ok(pro.sourceIds.includes('deepseek-model-list'));
  assert.ok(pro.sourceIds.includes('deepseek-v4-pricing'));
  assert.deepEqual(pro.sources.map(source => source.id), pro.sourceIds);
  assert.equal(archivedAiModels.some(model => model.slug === pro.slug), false);
});

test('a newer preview does not deprecate available Mistral GA or open-weight lines', () => {
  assert.equal(getModelBySlug('mistral-large-3').lifecycleStatus, 'open-weight');
  assert.equal(getModelBySlug('mistral-large-4').lifecycleStatus, 'preview');
  for (const slug of ['gpt-oss-120b', 'llama-4-scout']) {
    const model = getModelBySlug(slug);
    assert.ok(model);
    assert.equal(model.openWeights.value, true);
  }
});

test('organization-gated Mythos access is explicitly disclosed', () => {
  const model = getModelBySlug('claude-mythos-5-1');
  assert.equal(model.apiAvailable.value, true);
  assert.equal(model.apiAvailable.sourceId, 'anthropic-mythos-5-1');
  assert.match(model.apiAvailable.note, /验证.*组织|verified organization/i);
});

test('official Codex migration ID is distinct from the site current Sol slug', () => {
  const archived = archivedAiModels.find(model => model.slug === 'gpt-5-3-codex');
  assert.ok(archived);
  assert.equal(archived.officialReplacementModelId.value, 'gpt-6-sol');
  const target = getModelBySlug(archived.replacementModelSlug);
  assert.ok(target);
  assert.equal(target.officialModelId.value, 'gpt-6.1-sol');
  assert.ok(!target.officialAliases.includes('gpt-6-sol'));
  assert.match(archived.exclusionReason, /gpt-6-sol.*gpt-6\.1-sol/);
});

test('archive replacement chains terminate at a current model without cycles', () => {
  const records = new Map([...archivedAiModels, ...currentAiModels].map(model => [model.slug, model]));
  const current = new Set(currentAiModels.map(model => model.slug));
  for (const model of archivedAiModels.filter(model => model.replacementModelSlug)) {
    const visited = new Set([model.slug]);
    let target = model.replacementModelSlug;
    while (!current.has(target)) {
      assert.ok(records.has(target), `${model.slug}: missing replacement ${target}`);
      assert.ok(!visited.has(target), `${model.slug}: replacement cycle at ${target}`);
      visited.add(target);
      target = records.get(target).replacementModelSlug;
      assert.ok(target, `${model.slug}: chain ends at an archived model without replacement`);
    }
  }
});

test('overview, detail generation and sitemap consume current model routes only', async () => {
  const [overview, detail, sitemap] = await Promise.all([
    readFile(new URL('../src/app/ai-models/page.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/app/ai-models/[slug]/page.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/app/sitemap.js', import.meta.url), 'utf8')
  ]);
  assert.match(overview, /catalogModels=\{aiModels\}/);
  assert.match(detail, /currentAiModels\.map/);
  assert.doesNotMatch(detail, /allAiModels\.map/);
  assert.match(sitemap, /modelRoutes/);
  assert.ok(modelRoutes.includes('/ai-models/kimi-k3'));
  assert.doesNotMatch(`${overview}\n${detail}\n${sitemap}`, /\/ai-models\/compare/);
});
