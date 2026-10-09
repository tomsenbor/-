import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import * as explorer from '../src/lib/model-explorer.mjs';
import { getModelBySlug } from '../src/lib/model-data.mjs';

test('null prices never become verified labels or zero amounts', () => {
  assert.equal(typeof explorer.formatPricingAmount, 'function');
  const price = { status: 'verified', currency: 'CNY', billingUnit: '1M tokens' };
  assert.equal(explorer.formatPricingAmount(price, null), '未确认单价');
  assert.equal(explorer.formatPricingAmount(price, 0), '¥0 / 1M tokens');
  assert.equal(explorer.formatPricingAmount({ status: 'needs-review' }, null), '待复核');
});

test('DeepSeek uses exact API-document limits and separate peak/off-peak prices', () => {
  for (const [slug, peak, offpeak] of [['deepseek-v4-pro', 1.32, 0.66], ['deepseek-v4-1-flash', 0.3, 0.15]]) {
    const model = getModelBySlug(slug);
    assert.equal(model.contextWindow.value, 1048576);
    assert.equal(model.maxOutputTokens.value, 393216);
    assert.equal(model.maxOutputTokens.sourceId, 'deepseek-model-list');
    assert.deepEqual(model.reasoningEffortLevels.value, ['low', 'high', 'max']);
    assert.equal(model.pricing.standard.input, peak);
    assert.match(model.pricing.displayQualifier, /高峰/);
    assert.equal(model.pricing.variants.find(item => item.id === 'off-peak').standard.input, offpeak);
    assert.match(model.pricing.note, /UTC.*中国/);
    assert.equal(model.pricing.batch.input, null);
  }
  assert.equal(getModelBySlug('deepseek-v4-pro').snapshotId, null);
});

test('Gemini introductory pricing and reasoning levels are not confused with future regular pricing', () => {
  const flash = getModelBySlug('gemini-3-8-flash');
  assert.equal(flash.releaseDate.value, '2026-09-02');
  assert.equal(flash.pricing.standard.input, 0.75);
  assert.equal(flash.pricing.standard.output, 3.75);
  assert.equal(flash.pricing.effectiveUntil, '2026-12-31');
  const regular = flash.pricing.variants.find(item => item.id === 'regular-2027');
  assert.equal(regular.standard.input, 1.5);
  assert.equal(regular.effectiveFrom, '2027-01-01');
  assert.deepEqual(flash.reasoningEffortLevels.value, ['low', 'medium', 'high']);
  assert.deepEqual(getModelBySlug('gemini-3-1-pro-preview').reasoningEffortLevels.value, ['low', 'medium', 'high']);
  assert.deepEqual(getModelBySlug('gemini-3-5-flash-lite').reasoningEffortLevels.value, ['minimal', 'low', 'medium', 'high']);
  assert.equal(getModelBySlug('gemini-3-5-flash-lite').pricing.standard.cachedInput, 0.03);
});

test('standard price summaries retain region, period and promotion qualifications', () => {
  const price = { status: 'verified', currency: 'USD', billingUnit: '1M tokens',
    standard: { input: 1, output: 2 }, displayQualifier: '新加坡 · 入门价至2026-12-31' };
  assert.match(explorer.formatStandardPrice(price, 'input'), /新加坡.*2026-12-31/);
  assert.match(explorer.formatPricingSummary(price), /新加坡/);
  assert.equal(explorer.formatStandardPrice({ ...price, standard: { input: null }, variants: [{}] }, 'input'), '分条件定价，详见详情');
});

test('detail pricing consumes variant-specific currency, provenance, dates and conditions', () => {
  const source = readFileSync(new URL('../src/app/ai-models/[slug]/page.js', import.meta.url), 'utf8');
  assert.match(source, /pricing\.variants/);
  assert.match(source, /pricing=\{variant\}/);
  assert.match(source, /variant\.condition/);
  assert.match(source, /formatPricingAmount/);
  assert.doesNotMatch(source, /:\s*factStatusLabel\(pricing.status\)/);
});

test('Mistral launch sale remains separate from standard pricing and unreleased weights', () => {
  const large = getModelBySlug('mistral-large-4');
  assert.equal(large.openWeights.value, false);
  assert.match(large.openWeights.note, /coming soon/);
  assert.doesNotMatch(large.summary, /支持开放权重使用|已提供权重/);
  assert.equal(large.pricing.standard.input, 1.36);
  assert.equal(large.pricing.standard.cachedInput, 0.14);
  assert.equal(large.pricing.standard.output, 4.18);
  const sale = large.pricing.variants.find(item => item.id === 'launch-sale');
  assert.equal(sale.standard.input, 0.68);
  assert.equal(sale.standard.output, 2.09);
  assert.match(sale.condition, /2周/);
  assert.equal(sale.effectiveUntil, null);
  assert.equal(large.pricing.batch.input, null);
  assert.equal(getModelBySlug('codestral-25-08').pricing.standard.input, 0.3);
  assert.equal(getModelBySlug('mistral-small-4').releaseDate.value, '2026-03-16');
  assert.equal(getModelBySlug('ministral-3-14b').activeParameterCount.status, 'needs-review');
});

test('an unread Muse page cannot verify 1.3 capabilities by extrapolating a historic 1.1 record', () => {
  const muse = getModelBySlug('muse-spark');
  assert.equal(muse.name, 'Muse Spark 1.3');
  for (const key of ['releaseDate', 'officialModelId', 'apiAvailable', 'contextWindow', 'inputModalities', 'openWeights']) {
    assert.equal(muse[key].status, 'needs-review', key);
    assert.equal(muse[key].value, null, key);
  }
  assert.equal(muse.pricing.status, 'needs-review');
});

test('xAI model-specific caching, long context, efforts and aliases remain exact', () => {
  const grok = getModelBySlug('grok-4-7');
  assert.equal(grok.pricing.standard.cachedInput, 0.5);
  assert.equal(grok.pricing.longContext.input, 4);
  assert.deepEqual(grok.reasoningEffortLevels.value, ['low', 'medium', 'high', 'xhigh']);
  assert.equal(grok.batchApi.value, false);
  assert.match(grok.pricing.note, /200K.*边界/);
  const build = getModelBySlug('grok-build-0-1');
  assert.equal(build.pricing.longContext.input, 2);
  assert.deepEqual(build.officialAliases, ['grok-code-fast-1', 'grok-code-fast', 'grok-code-fast-1-0825']);
  assert.equal(build.batchApi.value, false);
  assert.equal(getModelBySlug('codestral-25-08').pricing.standard.cachedInput, 0.03);
});

test('Qwen regional prices preserve CNY, snapshot Batch limits and Tokyo conflicts', () => {
  const max = getModelBySlug('qwen3-8-max');
  assert.equal(max.snapshotId, 'qwen3.8-max-0902');
  assert.ok(max.officialAliases.includes('qwen3.8-max-2026-09-02'));
  assert.equal(max.pricing.currency, 'CNY');
  assert.equal(max.pricing.region, '华北2（北京）');
  assert.match(max.batchApi.note, /固定版本.*不支持/);
  assert.equal(max.pricing.explicitCaching.creation, 15);
  assert.equal(max.pricing.variants.find(item => item.id === 'international').standard.input, 14.988);
  assert.equal(max.pricing.variants.find(item => item.id === 'international').currency, 'CNY');
  const plus = getModelBySlug('qwen3-7-plus');
  assert.equal(plus.releaseDate.status, 'verified');
  assert.equal(plus.releaseDate.value, '2026-06-01');
  assert.equal(plus.releaseDate.sourceId, 'alibaba-model-releases');
  assert.equal(plus.releaseDate.verifiedAt, '2026-10-09');
  assert.equal(plus.pricing.longContext.threshold, 256000);
  assert.equal(plus.pricing.standard.cachedInput, 0.4);
  assert.equal(plus.pricing.variants.find(item => item.id === 'tokyo-conflict').status, 'needs-review');
  assert.equal(plus.pricing.variants.find(item => item.id === 'tokyo-conflict').standard.input, null);
  assert.equal(getModelBySlug('qwen3-8-flash').batchApi.value, false);
});

test('GLM shorthand is displayed without inventing an exact token integer or a FlashX alias', () => {
  for (const slug of ['glm-5-3', 'glm-5-3-flash']) {
    const model = getModelBySlug(slug);
    assert.equal(model.contextWindow.value, null);
    assert.equal(model.contextWindow.officialDisplayValue, '1M tokens（官方标示）');
    assert.equal(explorer.formatModelFact(model.contextWindow), '1M tokens（官方标示）');
    assert.equal(model.maxOutputTokens.value, null);
    assert.equal(model.maxOutputTokens.officialDisplayValue, '128K tokens（官方标示）');
    assert.ok(model.contextWindow.sourceId);
    assert.equal(model.contextWindow.verifiedAt, '2026-10-09');
    assert.ok(model.contextWindow.verificationMethod);
    assert.deepEqual(model.reasoningEffortLevels.value, ['low', 'high', 'max']);
    assert.ok(!model.officialAliases.includes('glm-5.3-flashx'));
  }
  assert.equal(getModelBySlug('glm-5-3').pricing.standard.cachedInput, 2);
  assert.equal(getModelBySlug('glm-5-3-flash').pricing.standard.cachedInput, 0.23);
  assert.equal(getModelBySlug('glm-5-3').releaseDate.value, '2026-08-19');
});

test('price variants show nested Batch, long context, priority and explicit cache costs', () => {
  assert.equal(typeof explorer.formatPriceVariant, 'function');
  const price = getModelBySlug('gemini-3-8-flash').pricing.variants.find(item => item.id === 'regular-2027');
  assert.match(explorer.formatPriceVariant(price), /Batch.*\$0\.75.*Priority.*\$2\.7/);
  const qwen = getModelBySlug('qwen3-8-max').pricing;
  assert.match(explorer.formatPriceVariant(qwen), /显式缓存创建.*¥15/);
  assert.equal(explorer.formatPriceVariant({ status: 'needs-review' }), '待复核');
});

test('verification summaries are derived after field reviews, including pending facts', () => {
  const muse = getModelBySlug('muse-spark');
  const facts = Object.values(muse).filter(value => value && typeof value === 'object' && 'status' in value && 'value' in value);
  assert.equal(muse.verification.verifiedFieldCount, facts.filter(fact => fact.status === 'verified').length);
  assert.equal(muse.verification.status, '待复核');
  assert.equal(getModelBySlug('kimi-k3').verification.checkedAt, '2026-10-09');
});

test('all unconfirmed Muse 1.3 facts remain review-needed, not supposedly unpublished', () => {
  const muse = getModelBySlug('muse-spark');
  for (const [key, fact] of Object.entries(muse)) {
    if (!fact || typeof fact !== 'object' || !('value' in fact)) continue;
    assert.equal(fact.status, 'needs-review', key);
    assert.equal(fact.value, null, key);
  }
});

test('primary long-context prices expose Batch and both cache-write methods', () => {
  assert.equal(typeof explorer.formatLongContextPrice, 'function');
  assert.match(explorer.formatLongContextPrice(getModelBySlug('claude-haiku-5-5').pricing),
    /100K.*Batch.*\$0\.25.*\$1\.25.*5分钟.*\$0\.625.*1小时.*\$1 /);
  assert.match(explorer.formatLongContextPrice(getModelBySlug('qwen3-7-plus').pricing),
    /256K.*Batch.*¥3.*¥12.*显式缓存创建.*¥7\.5.*命中.*¥0\.6/);
  const detail = readFileSync(new URL('../src/app/ai-models/[slug]/page.js', import.meta.url), 'utf8');
  assert.match(detail, /formatLongContextPrice\(pricing\)/);
  assert.match(detail, /label="缓存写入价格"[^\n]+note=\{shortContextNote\}/);
});

test('source review labels cannot call an unread source single-page verified', () => {
  assert.equal(typeof explorer.formatSourceReviewStatus, 'function');
  assert.equal(explorer.formatSourceReviewStatus({ verificationStatus: 'needs-review', verifiedAt: null, crossChecked: false }), '待复核');
  assert.equal(explorer.formatSourceReviewStatus({ verificationStatus: 'verified', verifiedAt: '2026-10-09', crossChecked: false }), '单页已核实');
  assert.equal(explorer.formatSourceReviewStatus({ verificationStatus: 'verified', verifiedAt: '2026-10-09', crossChecked: true }), '已交叉核对');
  const detail = readFileSync(new URL('../src/app/ai-models/[slug]/page.js', import.meta.url), 'utf8');
  assert.match(detail, /formatSourceReviewStatus\(source\)/);
  assert.match(detail, /source\.reviewNote/);
});

test('price filters and sorting separate currencies without inventing exchange rates', () => {
  const fixture = (slug, currency, input) => ({ slug, taskIds: [],
    pricing: { status: 'verified', currency, billingUnit: '1M tokens', standard: { input } } });
  const models = [fixture('usd-two', 'USD', 2), fixture('cny-small', 'CNY', 0.8),
    fixture('usd-one', 'USD', 1), fixture('cny-two', 'CNY', 2)];
  assert.deepEqual(explorer.filterModels(models, { priceBucket: 'USD:medium' }).map(item => item.slug), ['usd-two']);
  assert.deepEqual(explorer.filterModels(models, { priceBucket: 'CNY:medium' }).map(item => item.slug), ['cny-two']);
  assert.deepEqual(explorer.sortModels(models, 'price').map(item => item.slug), ['usd-one', 'usd-two', 'cny-small', 'cny-two']);
  assert.equal(typeof explorer.getModelPriceFilterOptions, 'function');
  const options = explorer.getModelPriceFilterOptions(models);
  assert.ok(options.some(([id, label]) => id === 'USD:low' && label.includes('USD')));
  assert.ok(options.some(([id, label]) => id === 'CNY:low' && label.includes('CNY')));
});

test('US regional pricing applies only to the supported Grok model, not Build', () => {
  const grok = getModelBySlug('grok-4-7');
  const build = getModelBySlug('grok-build-0-1');
  assert.match(grok.pricing.note, /US.*10%/);
  assert.doesNotMatch(build.pricing.note, /US端点另加10%/);
  assert.match(build.pricing.note, /US.*未列入/);
  assert.equal(build.regions.status, 'verified');
  assert.deepEqual(build.regions.value, ['us-east-1', 'us-west-2']);
  assert.match(build.regions.note, /集群.*不代表.*US/);
});
