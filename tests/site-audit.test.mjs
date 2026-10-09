import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import * as audit from '../scripts/audit-site.mjs';
import { getAllRoutes } from '../src/lib/site-data.mjs';
import { toolCategoryRoutes, toolRoutes, tools } from '../src/lib/tool-content.mjs';
import { guideCategoryRoutes, guideRoutes, guides } from '../src/lib/guide-content.mjs';
import { aiModels, modelRoutes } from '../src/lib/model-content.mjs';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const auditModuleUrl = new URL('../scripts/audit-site.mjs', import.meta.url).href;
const reportPath = path.resolve(projectRoot, '..', 'outputs', 'site-audit-report.md');

function reportSnapshot() {
  return existsSync(reportPath)
    ? { text: readFileSync(reportPath, 'utf8'), modified: statSync(reportPath).mtimeMs }
    : null;
}

test('importing the site audit does not run the CLI or write its report', () => {
  const before = reportSnapshot();
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', `
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    const rejectWrite = () => { throw new Error('audit import attempted a filesystem write'); };
    fs.mkdirSync = rejectWrite;
    fs.writeFileSync = rejectWrite;
    syncBuiltinESMExports();
    await import(${JSON.stringify(auditModuleUrl)});
  `], { cwd: projectRoot, encoding: 'utf8', timeout: 10000 });

  assert.equal(result.status, 0, result.stderr || result.error?.message);
  assert.equal(result.stdout, '');
  assert.deepEqual(reportSnapshot(), before);
});

function auditFunction(name) {
  assert.equal(typeof audit[name], 'function', `${name} should be an import-safe audit interface`);
  return audit[name];
}

const linkOptions = {
  routes: new Set(['/ai-tools', '/methodology']),
  publicDir: path.join(projectRoot, 'public'),
  redirects: new Map([['/tools', '/ai-tools'], ['/global-ai-tools', '/ai-tools']]),
  generatedAssets: new Set(['/icon.svg'])
};

test('audit covers all tools, guides, their categories and current model routes', () => {
  const routes = auditFunction('collectAuditRoutes')();
  const expected = new Set([...getAllRoutes(), ...toolRoutes, ...toolCategoryRoutes,
    ...guideRoutes, ...guideCategoryRoutes, ...modelRoutes]);
  assert.ok(routes instanceof Set);
  assert.deepEqual([...routes].sort(), [...expected].sort());
  assert.equal(routes.has('/ai-models/compare'), false);
});

test('existing canonical links ignore query parameters', () => {
  assert.deepEqual(auditFunction('classifyInternalHref')('/ai-tools?source=home', linkOptions),
    { kind: 'page', target: '/ai-tools', valid: true });
});

test('a fragment preserves its target for later rendered-page validation', () => {
  assert.deepEqual(auditFunction('classifyInternalHref')('/methodology?source=footer#ai-models', linkOptions),
    { kind: 'anchor', target: '/methodology#ai-models', valid: true });
});

test('actual page redirects remain valid internal entrances', () => {
  for (const href of ['/tools', '/global-ai-tools']) {
    assert.deepEqual(auditFunction('classifyInternalHref')(href, linkOptions),
      { kind: 'redirect', target: '/ai-tools', valid: true });
  }
});

test('existing template downloads are local assets rather than missing pages', () => {
  for (const href of ['/templates/xiaohongshu-prompt-pack.md', '/templates/wechat-article-outline.md',
    '/templates/ai-tool-review-sheet.csv', '/templates/video-script-template.md']) {
    assert.deepEqual(auditFunction('classifyInternalHref')(href, linkOptions),
      { kind: 'asset', target: href, valid: true });
  }
});

test('application-generated icon resources do not require a public copy', () => {
  assert.deepEqual(auditFunction('classifyInternalHref')('/icon.svg?v=1', linkOptions),
    { kind: 'asset', target: '/icon.svg', valid: true });
});

test('a valid dynamic route prefix cannot hide a nonexistent detail slug', () => {
  for (const href of ['/ai-tools/not-a-real-tool', '/ai-models/not-a-real-model',
    '/guides/category/not-a-real-category']) {
    assert.deepEqual(auditFunction('classifyInternalHref')(href, linkOptions),
      { kind: 'missing', target: href, valid: false });
  }
});

test('local asset validation rejects traversal outside public', () => {
  for (const href of ['/../package.json', '/%2e%2e/package.json', '/%2e%2e%5cpackage.json']) {
    assert.equal(auditFunction('classifyInternalHref')(href, linkOptions).valid, false, href);
  }
});

test('a public directory is not itself a downloadable file', () => {
  assert.equal(auditFunction('classifyInternalHref')('/icons', linkOptions).valid, false);
});

test('redirect chains resolve to a real target and redirect cycles are rejected', () => {
  const chain = { ...linkOptions, redirects: new Map([['/old', '/legacy'], ['/legacy', '/ai-tools']]) };
  assert.deepEqual(auditFunction('classifyInternalHref')('/old', chain),
    { kind: 'redirect', target: '/ai-tools', valid: true });
  const cycle = { ...linkOptions, redirects: new Map([['/old', '/legacy'], ['/legacy', '/old']]) };
  assert.equal(auditFunction('classifyInternalHref')('/old', cycle).valid, false);
});

test('redirect discovery reads both real page redirects and next configuration', async () => {
  const redirects = await auditFunction('collectAuditRedirects')();
  assert.equal(redirects.get('/tools'), '/ai-tools');
  assert.equal(redirects.get('/global-ai-tools'), '/ai-tools');
  assert.equal(redirects.get('/favicon.ico'), '/icon.svg');
  assert.equal(redirects.has('/submit'), false);
  assert.equal(redirects.has('/free-tools'), false);
});

test('route file discovery selects model and category templates rather than ordinary details', () => {
  for (const [route, expected] of [
    ['/ai-models/gpt-6-sol', 'src/app/ai-models/[slug]/page.js'],
    ['/ai-tools/category/chatbot', 'src/app/ai-tools/category/[slug]/page.js'],
    ['/guides/category/ai-assistant', 'src/app/guides/category/[slug]/page.js']
  ]) {
    const file = auditFunction('routeToPageFile')(route);
    assert.equal(path.relative(projectRoot, file).split(path.sep).join('/'), expected);
    assert.ok(existsSync(file));
  }
});

test('audit report uses the complete data and does not write when called programmatically', async () => {
  const before = reportSnapshot();
  const result = await auditFunction('runSiteAudit')();
  assert.equal(result.counts.tools, tools.length);
  assert.equal(result.counts.guides, guides.length);
  assert.equal(result.counts.models, aiModels.length);
  assert.equal(result.counts.routes, new Set([...getAllRoutes(), ...toolRoutes, ...toolCategoryRoutes,
    ...guideRoutes, ...guideCategoryRoutes, ...modelRoutes]).size);
  assert.match(result.report, new RegExp(`- Models: ${aiModels.length}(?:\\n|$)`));
  assert.deepEqual(reportSnapshot(), before);
  assert.equal(result.issues.some(issue => issue.type === 'route-file'), false);
  assert.equal(result.issues.some(issue => issue.page === '/global-ai-tools'), false);
  assert.equal(result.issues.some(issue => issue.type === 'internal-link' && issue.page.startsWith('/templates/')), false);
  assert.equal(result.issues.some(issue => issue.type === 'seo' && /global-ai-tools|(?:^|\\)tools\\page/.test(issue.page)), false);
});

test('full-data auditing does not demand invented ratings, image URLs or legacy-only tags', async () => {
  const result = await auditFunction('runSiteAudit')();
  const expanded = new Set(tools.filter(tool => tool.rating == null).map(tool => `/ai-tools/${tool.slug}`));
  assert.ok(expanded.size > 0);
  const falseErrors = result.issues.filter(issue => expanded.has(issue.page)
    && issue.severity === 'error' && ['rating', 'region', 'icon', 'icon-alt', 'tool-data'].includes(issue.type));
  assert.deepEqual(falseErrors, []);
});

test('teaching users to replace sensitive text with placeholders is not unfinished content', async () => {
  const result = await auditFunction('runSiteAudit')();
  assert.equal(result.issues.some(issue => issue.type === 'content-placeholder'
    && issue.page.split(path.sep).join('/') === 'src/app/videos/[slug]/page.js'), false);
});

test('repeated programmatic audits do not duplicate accumulated issues', async () => {
  const run = auditFunction('runSiteAudit');
  const first = await run();
  const second = await run();
  assert.deepEqual(second.issues, first.issues);
});

test('guide-only selection categories are not rejected by the tool taxonomy', async () => {
  const result = await auditFunction('runSiteAudit')();
  const selectionPages = new Set(['/guides/choose-ai-assistant-guide',
    '/guides/choose-ai-writing-tool-guide', '/guides/choose-ai-creative-tool-guide']);
  assert.deepEqual(result.issues.filter(issue => selectionPages.has(issue.page)
    && issue.type === 'guide-data' && issue.issue === 'invalid categorySlug'), []);
});
