import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

import { categories, comparisons, videos } from '../src/lib/site-data.mjs';
import { guideCategories, guides } from '../src/lib/guide-content.mjs';
import { toolCategories, tools } from '../src/lib/tool-content.mjs';
import { currentAiModels, modelVendors } from '../src/lib/model-content.mjs';
import {
  ABOUT_META_DESCRIPTION,
  PRIVACY_META_DESCRIPTION,
  categoryMetaDescription,
  comparisonMetaDescription,
  guideCategoryMetaDescription,
  guideMetaDescription,
  modelMetaDescription,
  topicCategoryMetaDescription,
  toolMetaDescription,
  videoMetaDescription,
  videoMetaTitle
} from '../src/lib/seo.mjs';

test('tool, category, comparison, and guide metadata descriptions are sufficiently informative', () => {
  for (const tool of tools) assert.ok(toolMetaDescription(tool).length >= 70, `tool meta too short: ${tool.slug}`);
  for (const category of toolCategories) assert.ok(categoryMetaDescription(category).length >= 70, `category meta too short: ${category.slug}`);
  for (const category of categories) assert.ok(topicCategoryMetaDescription(category).length >= 70, `topic category meta too short: ${category.slug}`);
  for (const category of guideCategories) assert.ok(guideCategoryMetaDescription(category).length >= 70, `guide category meta too short: ${category.slug}`);
  for (const comparison of comparisons) assert.ok(comparisonMetaDescription(comparison).length >= 70, `comparison meta too short: ${comparison.slug}`);
  for (const guide of guides) assert.ok(guideMetaDescription(guide).length >= 70, `guide meta too short: ${guide.slug}`);
  for (const video of videos) assert.ok(videoMetaDescription(video.title, video.description).length >= 70, `video meta too short: ${video.slug}`);
  for (const model of currentAiModels) {
    const vendor = modelVendors.find((item) => item.id === model.vendorSlug);
    assert.ok(modelMetaDescription(model, vendor?.name).length >= 70, `model meta too short: ${model.slug}`);
  }
});

test('adequate descriptions stay unchanged and about/privacy descriptions are distinct', () => {
  const complete = '这是一条已经充分说明页面主题、主要内容、适用读者、核心价值、阅读价值和重要信息的完整元描述，也清楚交代了内容范围与页面用途，因此不需要再追加通用说明内容。';
  assert.ok(complete.length >= 70);
  assert.equal(toolMetaDescription({ name: '示例', summary: complete }), complete);
  assert.ok(ABOUT_META_DESCRIPTION.length >= 70);
  assert.ok(PRIVACY_META_DESCRIPTION.length >= 70);
  assert.notEqual(ABOUT_META_DESCRIPTION, PRIVACY_META_DESCRIPTION);
});

test('static resource and contact pages describe their specific content without short generic metadata', () => {
  for (const slug of ['free-ai-tools', 'templates', 'methodology', 'contact']) {
    const page = readFileSync(new URL(`../src/app/${slug}/page.js`, import.meta.url), 'utf8');
    const description = page.match(/description: '([^']+)'/)?.[1];
    assert.ok(description && description.length >= 70, slug);
    assert.ok(description.length <= 160, slug);
    assert.doesNotMatch(description, /最强|保证收录|永久免费/);
  }
});

test('Gemini comparison and video metadata titles no longer duplicate each other', () => {
  const comparison = comparisons.find((item) => item.slug === 'gemini-vs-chatgpt');
  const video = videos.find((item) => item.slug === 'gemini-vs-chatgpt-video');
  assert.ok(comparison && video);
  assert.notEqual(comparison.title, videoMetaTitle(video.title));
});

test('model library overview description explains its decision-support content', async () => {
  const { readFile } = await import('node:fs/promises');
  const page = await readFile(new URL('../src/app/ai-models/page.js', import.meta.url), 'utf8');
  assert.match(page, /已核实参数与数据状态，按实际任务发现候选模型并辅助选型/);
});

test('ai-tools mobile title break is responsive and preserves one semantic heading', async () => {
  const componentUrl = new URL('../src/components/ToolExplorer.jsx', import.meta.url);
  const cssUrl = new URL('../src/app/ai-tools/ai-tools.module.css', import.meta.url);
  const { readFile } = await import('node:fs/promises');
  const [component, css] = await Promise.all([readFile(componentUrl, 'utf8'), readFile(cssUrl, 'utf8')]);
  assert.equal((component.match(/<h1\b/g) ?? []).length, 1);
  assert.match(component, /探索适合你的[\s\S]*mobileOnlyBreak[\s\S]*AI 工具/);
  assert.match(css, /\.mobileOnlyBreak\s*\{\s*display:\s*none/);
  assert.match(css, /@media\s*\(max-width:\s*700px\)[\s\S]*\.mobileOnlyBreak\s*\{\s*display:\s*block/s);
});

test('global security headers include transport, MIME, referrer, permissions, and CSP protections', async () => {
  const configUrl = pathToFileURL(resolve('next.config.mjs'));
  const { default: config } = await import(configUrl.href);
  const routes = await config.headers();
  const headers = Object.fromEntries(routes[0].headers.map(({ key, value }) => [key.toLowerCase(), value]));
  assert.equal(routes[0].source, '/:path*');
  assert.equal(headers['strict-transport-security'], 'max-age=31536000');
  assert.equal(headers['x-content-type-options'], 'nosniff');
  assert.ok(headers['referrer-policy']);
  assert.ok(headers['permissions-policy']);
  assert.match(headers['content-security-policy'], /default-src 'self'/);
  assert.match(headers['content-security-policy'], /frame-src[^;]*youtube/);
  assert.match(headers['content-security-policy'], /object-src 'none'/);
});
