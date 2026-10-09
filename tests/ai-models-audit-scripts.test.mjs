import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const auditUrl = new URL('../scripts/audit-model-sources.mjs', import.meta.url);
const freshnessUrl = new URL('../scripts/check-model-freshness.mjs', import.meta.url);
const reportUrl = new URL('../scripts/generate-model-audit-report.mjs', import.meta.url);

test('all three model audit scripts exist', () => {
  for (const url of [auditUrl, freshnessUrl, reportUrl]) assert.equal(existsSync(fileURLToPath(url)), true);
});

test('CLI entry guards work when the workspace resolves through a Windows junction', () => {
  for (const url of [auditUrl, freshnessUrl, reportUrl]) {
    const source = readFileSync(fileURLToPath(url), 'utf8');
    assert.match(source, /basename\(process\.argv\[1\]/);
  }
});

test('source audit detects redirects and reachability without mutating model data', async () => {
  const { auditSources } = await import(auditUrl);
  const fakeFetch = async (url) => ({ ok: true, status: 200, redirected: url.includes('redirect'), url: `${url}/final` });
  const result = await auditSources([
    { id: 'a', url: 'https://developers.openai.com/test' },
    { id: 'b', url: 'https://docs.x.ai/redirect' }
  ], { fetchImpl: fakeFetch });
  assert.equal(result.length, 2);
  assert.equal(result[0].reachable, true);
  assert.equal(result[1].redirected, true);
});

test('source audit preserves historic manual review but flags current access failure', async () => {
  const { auditSources } = await import(auditUrl);
  const failedFetch = async () => { throw new Error('blocked by automated access policy'); };
  const [result] = await auditSources([{
    id: 'manual-source',
    url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview',
    verificationStatus: 'verified',
    verificationMethod: 'manual',
    verifiedAt: '2026-08-05'
  }], { fetchImpl: failedFetch });
  assert.equal(result.reachable, false);
  assert.equal(result.manualVerified, true);
  assert.equal(result.needsManualReview, true);
  assert.equal(result.verificationInvalidated, false);
});

test('historical verification does not hide a current 404 source', async () => {
  const { auditSources } = await import(auditUrl);
  const [result] = await auditSources([{ id: 'official-fixture', url: 'https://openai.com/not-found',
    verificationStatus: 'verified', verificationMethod: 'manual', verifiedAt: '2026-08-05' }],
  { fetchImpl: async () => ({ ok: false, status: 404, redirected: false, url: 'https://openai.com/not-found' }) });
  assert.equal(result.reachable, false);
  assert.equal(result.manualVerified, true);
  assert.equal(result.needsManualReview, true);
});

test('current source audit distinguishes readable body, restrictions, redirects and unsafe final hosts', async () => {
  const { auditSources } = await import(auditUrl);
  for (const status of [200, 301, 302, 403, 429, 404]) {
    const [result] = await auditSources([{ id: 'fixture', url: 'https://openai.com/page' }],
      { fetchImpl: async () => ({ ok: status === 200, status, redirected: [301, 302].includes(status),
        url: 'https://openai.com/page', text: async () => '<html><title>Official model</title><body>Model parameters and pricing.</body></html>' }) });
    assert.equal(result.bodyReadable, status === 200, String(status));
    assert.equal(result.restricted, [403, 429].includes(status));
    assert.equal(result.needsManualReview, status !== 200);
  }
  const [unsafe] = await auditSources([{ id: 'fixture', url: 'https://openai.com/page' }],
    { fetchImpl: async () => ({ ok: true, status: 200, redirected: true, url: 'https://unapproved.example/model', text: async () => 'Page content' }) });
  assert.equal(unsafe.finalUrlAllowed, false);
  assert.equal(unsafe.bodyReadable, false);
  assert.equal(unsafe.needsManualReview, true);
});

test('field freshness uses actual audit date and individual 7, 14 and 30 day windows', async () => {
  const { checkModelFreshness } = await import(freshnessUrl);
  const { getModelBySlug } = await import('../src/lib/model-data.mjs');
  const base = getModelBySlug('gpt-6-sol');
  const fixture = { ...base,
    contextWindow: { ...base.contextWindow, verifiedAt: '2026-09-24' },
    maxOutputTokens: { ...base.maxOutputTokens, verifiedAt: '2026-09-25' },
    knowledgeCutoff: { ...base.knowledgeCutoff, verifiedAt: '2026-09-08' },
    pricing: { ...base.pricing, verifiedAt: '2026-10-01' } };
  const result = checkModelFreshness([fixture], { asOf: '2026-10-09' });
  assert.equal(result.summary.staleModels, 0);
  assert.ok(result.summary.staleFields >= 3);
  assert.ok(result.warnings.some(item => item.includes('.contextWindow')));
  assert.ok(result.warnings.some(item => item.includes('.knowledgeCutoff')));
  assert.ok(result.warnings.some(item => item.includes('.pricing')));
  assert.ok(!result.warnings.some(item => item.includes('.maxOutputTokens')));
  const { buildAuditReport } = await import(reportUrl);
  const future = buildAuditReport({ asOf: '2026-11-10' });
  assert.match(future, /生成日期：2026-11-10/);
  assert.doesNotMatch(future, /过期数据：0/);
});

test('price variants use the same seven-day window and public stale counts are field based', async () => {
  const { getModelBySlug, getModelDataStats } = await import('../src/lib/model-data.mjs');
  const { checkModelFreshness } = await import(freshnessUrl);
  const model = getModelBySlug('gpt-6-sol');
  const fixture = { ...model, pricing: { ...model.pricing,
    variants: [{ ...model.pricing, id: 'dated', verifiedAt: '2026-10-01', variants: [] }] } };
  const result = checkModelFreshness([fixture], { asOf: '2026-10-09' });
  assert.ok(result.warnings.some(item => item.includes('.pricing.dated')));
  const stats = getModelDataStats([fixture], [], { asOf: '2026-10-09' });
  assert.ok(stats.staleFieldCount > 0);
  assert.equal(stats.staleModelCount, 0);
});

test('a redirect to a non-allowed host is recorded without fetching that host', async () => {
  const { auditSources } = await import(auditUrl);
  const called = [];
  const [result] = await auditSources([{ id: 'fixture', url: 'https://openai.com/page' }], { fetchImpl: async url => {
    called.push(url);
    return { ok: false, status: 302, headers: { get: () => 'https://unapproved.example/model' }, url };
  } });
  assert.deepEqual(called, ['https://openai.com/page']);
  assert.equal(result.error, 'disallowed-final-host');
  assert.equal(result.finalUrl, 'https://unapproved.example/model');
});

test('GitHub subdomains cannot bypass the approved repository-owner boundary', async () => {
  const { isAllowedOfficialSource } = await import('../src/lib/model-sources.mjs');
  const { auditSources } = await import(auditUrl);
  assert.equal(isAllowedOfficialSource('https://gist.github.com/unapproved/model'), false);
  assert.equal(isAllowedOfficialSource('https://github.com/unapproved/model'), false);
  assert.equal(isAllowedOfficialSource('https://github.com/meta-llama/llama-models'), true);
  assert.equal(isAllowedOfficialSource('http://github.com/meta-llama/llama-models'), false);
  assert.equal(isAllowedOfficialSource('ftp://openai.com/models'), false);
  const called = [];
  const [result] = await auditSources([{ id: 'fixture', url: 'https://github.com/meta-llama/llama-models' }], { fetchImpl: async url => {
    called.push(url);
    return { ok: false, status: 302, url, headers: { get: () => 'https://gist.github.com/unapproved/model' } };
  } });
  assert.equal(called.length, 1);
  assert.equal(result.finalUrlAllowed, false);
  assert.equal(result.needsManualReview, true);
});

test('freshness audit checks review periods, lifecycle replacements and provenance', async () => {
  const { checkModelFreshness } = await import(freshnessUrl);
  const { allAiModels } = await import('../src/lib/model-data.mjs');
  const result = checkModelFreshness(allAiModels, { asOf: '2026-09-23' });
  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.checkedModels, allAiModels.length);
  assert.ok(result.summary.checkedFacts > 0);
});

test('source-backed needs-review API identity does not exclude an official weight model', async () => {
  const { checkModelFreshness } = await import(freshnessUrl);
  const { currentAiModels } = await import('../src/lib/model-data.mjs');
  const model = currentAiModels.find(item => item.slug === 'llama-4-scout');
  assert.equal(model.officialModelId.status, 'needs-review');
  assert.equal(model.officialModelId.value, null);
  assert.ok(model.weightDownloadId.value);
  assert.equal(checkModelFreshness([model], { asOf: '2026-10-09' }).errors.length, 0);
});

test('completed 2026-08-05 review advances the model-level review window without changing the catalog', async () => {
  const { checkModelFreshness } = await import(freshnessUrl);
  const { allAiModels } = await import('../src/lib/model-data.mjs');
  const result = checkModelFreshness(allAiModels, { asOf: '2026-08-05' });
  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.staleModels, 0);
  assert.equal(result.summary.checkedModels, allAiModels.length);
});

test('report generator returns Markdown with model, source, price and stale counts', async () => {
  const { buildAuditReport } = await import(reportUrl);
  const { archivedAiModels, currentAiModels } = await import('../src/lib/model-data.mjs');
  const { modelSources } = await import('../src/lib/model-sources.mjs');
  const markdown = buildAuditReport();
  assert.match(markdown, /AI 模型数据审计报告/);
  assert.match(markdown, /当前模型/);
  assert.match(markdown, /官方来源/);
  assert.match(markdown, /价格完整模型/);
  assert.match(markdown, /过期数据/);
  assert.match(markdown, new RegExp(`排除与归档记录：${archivedAiModels.length}`));
  assert.doesNotMatch(markdown, /Kimi K3.*needs-review/);
  assert.match(markdown, new RegExp(`当前模型：${currentAiModels.length}`));
  assert.match(markdown, /最新人工来源复核日期：2026-10-09/);
  const historicalVerified = modelSources.filter(source => source.verificationStatus === 'verified').length;
  assert.match(markdown, new RegExp(`历史记录中已有人工核查记录的官方来源：${historicalVerified}`));
  assert.match(markdown, /最新核查日期记录来源：2026-10-09（\d+ 条）/);
  const pending = modelSources.filter(source => source.verificationStatus !== 'verified');
  assert.deepEqual(pending.map(source => source.id), ['meta-muse-spark-1-3', 'meta-muse-spark-1-3-release']);
  assert.match(markdown, new RegExp(`待人工复核官方来源：${pending.length}`));
});
