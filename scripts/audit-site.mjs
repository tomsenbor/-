import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SITE_URL,
  categories,
  comparisons,
  getAllRoutes,
  navItems,
  staticRoutes,
  templates,
  videos
} from '../src/lib/site-data.mjs';
import { toolCategories, toolCategoryRoutes, toolRoutes, tools } from '../src/lib/tool-content.mjs';
import { guideCategories, guideCategoryRoutes, guideRoutes, guides } from '../src/lib/guide-content.mjs';
import { aiModels, modelRoutes } from '../src/lib/model-content.mjs';
import nextConfig from '../next.config.mjs';
import sitemap from '../src/app/sitemap.js';

const __filename = fileURLToPath(import.meta.url);
const projectRoot = path.resolve(path.dirname(__filename), '..');
const workspaceRoot = path.resolve(projectRoot, '..');
const outputDir = path.join(workspaceRoot, 'outputs');
const reportPath = path.join(outputDir, 'site-audit-report.md');

const srcDir = path.join(projectRoot, 'src');
const appDir = path.join(srcDir, 'app');
const publicDir = path.join(projectRoot, 'public');

const requestedCanonicalChecks = [
  { requested: '/', actual: '/', note: 'home route' },
  { requested: '/global-ai-tools', actual: '/ai-tools', note: 'legacy global tool entrance' },
  { requested: '/tools', actual: '/ai-tools', note: 'project currently uses /ai-tools for the AI tool library' },
  { requested: '/china-ai-tools', actual: '/china-ai-tools', note: 'china AI tools list' },
  { requested: '/guides', actual: '/guides', note: 'guides list' },
  { requested: '/compare', actual: '/compare', note: 'compare list' },
  { requested: '/videos', actual: '/videos', note: 'videos list' },
  { requested: '/free-ai-tools', actual: '/free-ai-tools', note: 'free tools' },
  { requested: '/templates', actual: '/templates', note: 'templates list' },
  { requested: '/contact', actual: '/contact', note: 'contact page' },
  { requested: '/ai-tools/chatgpt', actual: '/ai-tools/chatgpt', note: 'key tool detail' },
  { requested: '/ai-tools/claude', actual: '/ai-tools/claude', note: 'key tool detail' },
  { requested: '/ai-tools/gemini', actual: '/ai-tools/gemini', note: 'key tool detail' },
  { requested: '/ai-tools/deepseek', actual: '/ai-tools/deepseek', note: 'key tool detail' },
  { requested: '/guides/chatgpt-beginner-guide', actual: '/guides/chatgpt-beginner-guide', note: 'key guide detail' },
  { requested: '/videos/chatgpt-3min-guide', actual: '/videos/chatgpt-3min-guide', note: 'video detail' },
  { requested: '/compare/chatgpt-vs-claude', actual: '/compare/chatgpt-vs-claude', note: 'key compare detail' }
];

const placeholderPatterns = [
  { pattern: 'TODO', label: 'TODO marker' },
  { pattern: '待补充', label: 'pending-content marker' },
  { pattern: '这里填写', label: 'fill-here marker' },
  { pattern: '占位', label: 'placeholder marker' },
  { pattern: '后续补充', label: 'future-fill marker' },
  { pattern: '人工教程占位', label: 'manual-guide placeholder marker' },
  { pattern: 'xxx', label: 'xxx placeholder marker' }
];

const issues = [];

function addIssue({ page = '-', type, item = '-', issue, severity = 'warning', fixed = false, note = '' }) {
  issues.push({ page, type, item, issue, severity, fixed, note });
}

export function collectAuditRoutes() {
  return new Set([...getAllRoutes(), ...toolRoutes, ...toolCategoryRoutes,
    ...guideRoutes, ...guideCategoryRoutes, ...modelRoutes]);
}

function publicPathExists(publicPath, root = publicDir) {
  if (!publicPath || !publicPath.startsWith('/')) return false;
  const target = path.resolve(root, publicPath.slice(1));
  const relative = path.relative(path.resolve(root), target);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
    && existsSync(target) && statSync(target).isFile();
}

export function classifyInternalHref(href, { routes, publicDir: root, redirects = new Map(), generatedAssets = new Set() }) {
  const missing = { kind: 'missing', target: href, valid: false };
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return missing;
  let pathname;
  let hash;
  try {
    const decoded = decodeURIComponent(href.split(/[?#]/)[0]);
    if (decoded.includes('\\') || decoded.split('/').some(part => part === '..' || part === '.')) return missing;
    const url = new URL(href, SITE_URL);
    pathname = decodeURIComponent(url.pathname).replace(/\/+$/, '') || '/';
    hash = url.hash;
  } catch {
    return missing;
  }
  let target = pathname;
  const visited = new Set();
  while (redirects.has(target)) {
    if (visited.has(target)) return missing;
    visited.add(target);
    target = redirects.get(target);
  }
  const isPage = routes.has(target);
  const isAsset = generatedAssets.has(target) || publicPathExists(target, root);
  if (!isPage && !isAsset) return missing;
  return {
    kind: visited.size ? 'redirect' : isPage ? (hash ? 'anchor' : 'page') : 'asset',
    target: `${target}${hash}`, valid: true
  };
}

export function routeToPageFile(route) {
  if (route === '/') return path.join(appDir, 'page.js');

  const parts = route.split('/').filter(Boolean);
  if (parts.length === 1) return path.join(appDir, parts[0], 'page.js');
  if (parts[0] === 'categories') return path.join(appDir, 'categories', '[slug]', 'page.js');
  if (parts[0] === 'ai-models') return path.join(appDir, 'ai-models', '[slug]', 'page.js');
  if (['ai-tools', 'guides'].includes(parts[0]) && parts[1] === 'category') {
    return path.join(appDir, parts[0], 'category', '[slug]', 'page.js');
  }
  if (parts[0] === 'ai-tools') return path.join(appDir, 'ai-tools', '[slug]', 'page.js');
  if (parts[0] === 'guides') return path.join(appDir, 'guides', '[slug]', 'page.js');
  if (parts[0] === 'compare') return path.join(appDir, 'compare', '[slug]', 'page.js');
  if (parts[0] === 'videos') return path.join(appDir, 'videos', '[slug]', 'page.js');
  return path.join(appDir, ...parts, 'page.js');
}

function listFiles(dir, extensions = new Set(['.js', '.jsx', '.mjs', '.ts', '.tsx', '.css'])) {
  const files = [];

  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...listFiles(fullPath, extensions));
    } else if (extensions.has(path.extname(fullPath))) {
      files.push(fullPath);
    }
  }

  return files;
}

function duplicates(values) {
  const seen = new Set();
  const duplicateSet = new Set();

  for (const value of values) {
    if (seen.has(value)) duplicateSet.add(value);
    seen.add(value);
  }

  return [...duplicateSet];
}

export async function collectAuditRedirects() {
  const redirects = new Map((await nextConfig.redirects()).map(row => [row.source, row.destination]));
  for (const file of listFiles(appDir).filter(file => path.basename(file) === 'page.js')) {
    const source = readFileSync(file, 'utf8');
    const destination = source.match(/permanentRedirect\(\s*['"]([^'"]+)['"]\s*\)/)?.[1];
    if (!destination) continue;
    const relative = path.relative(appDir, path.dirname(file)).split(path.sep).join('/');
    if (!relative.includes('[')) redirects.set(`/${relative}`, destination);
  }
  return redirects;
}

function collectGeneratedAssets() {
  const assets = new Set(readdirSync(appDir)
    .filter(name => /^(?:icon|apple-icon|favicon)\.(?:svg|png|jpg|jpeg|ico)$/.test(name))
    .map(name => `/${name}`));
  if (existsSync(path.join(appDir, 'robots.js'))) assets.add('/robots.txt');
  if (existsSync(path.join(appDir, 'sitemap.js'))) assets.add('/sitemap.xml');
  return assets;
}

function collectStaticInternalHrefs(files) {
  const rows = [];
  const hrefRegexes = [
    /href=["'](\/[^"'{}]*)["']/g,
    /href:\s*["'](\/[^"'{}]*)["']/g
  ];

  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const relativeFile = path.relative(projectRoot, file);

    for (const regex of hrefRegexes) {
      for (const match of source.matchAll(regex)) {
        rows.push({ href: match[1].replace(/\/$/, '') || '/', file: relativeFile });
      }
    }
  }

  return rows;
}

function checkRouteCoverage(routeSet, linkOptions) {
  for (const row of requestedCanonicalChecks) {
    if (!classifyInternalHref(row.requested, linkOptions).valid) {
      addIssue({
        page: row.requested,
        type: 'route',
        item: row.note,
        issue: `route is missing: ${row.actual}`,
        severity: 'error',
        note: 'Generated route data does not include this page.'
      });
    }
  }

  for (const route of routeSet) {
    const pageFile = routeToPageFile(route);
    if (!existsSync(pageFile)) {
      addIssue({
        page: route,
        type: 'route-file',
        item: path.relative(projectRoot, pageFile),
        issue: 'route is generated but matching app page file was not found',
        severity: 'error'
      });
    }
  }
}

function checkNavigation(linkOptions) {
  for (const item of navItems) {
    if (!classifyInternalHref(item.href, linkOptions).valid) {
      addIssue({
        page: item.href,
        type: 'navigation',
        item: item.label,
        issue: 'nav item href is not in generated route data',
        severity: 'error'
      });
    }
  }
}

function checkStaticLinks(linkOptions, sourceFiles) {
  const seen = new Set();
  for (const { href, file } of collectStaticInternalHrefs(sourceFiles)) {
    const key = `${href}:${file}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (!classifyInternalHref(href, linkOptions).valid) {
      addIssue({
        page: href,
        type: 'internal-link',
        item: file,
        issue: 'static internal href is not in generated route data',
        severity: 'warning',
        note: 'Checked against complete canonical routes, actual redirects and local resources; rendered anchors require browser/HTTP validation.'
      });
    }
  }
}

function checkDataIntegrity(routeSet) {
  const categorySlugs = new Set([...categories, ...toolCategories].map(category => category.slug));
  const guideCategorySlugs = new Set([...categories, ...guideCategories].map(category => category.slug));
  const toolSlugs = new Set(tools.map((tool) => tool.slug));
  const toolNames = new Set(tools.map((tool) => tool.name));
  const allowedComparisonNames = new Set(['Google 搜索', '国内AI配音工具', 'Google 鎼滅储', '鍥藉唴AI閰嶉煶宸ュ叿']);

  for (const [type, rows] of [
    ['tool', tools],
    ['guide', guides],
    ['video', videos],
    ['comparison', comparisons],
    ['category', categories],
    ['template', templates],
    ['model', aiModels]
  ]) {
    for (const slug of duplicates(rows.map((row) => row.slug))) {
      addIssue({ page: '-', type: 'data-duplicate', item: `${type}:${slug}`, issue: 'duplicate slug', severity: 'error' });
    }
  }

  for (const tool of tools) {
    const page = `/ai-tools/${tool.slug}`;

    for (const field of ['slug', 'name', 'categorySlug', 'summary', 'pricing', 'pricingLabel', 'region', 'icon', 'iconAlt']) {
      if (!tool[field]) {
        addIssue({ page, type: 'tool-data', item: field, issue: 'missing required tool field', severity: 'error' });
      }
    }

    if (!categorySlugs.has(tool.categorySlug)) {
      addIssue({ page, type: 'tool-data', item: tool.categorySlug, issue: 'invalid categorySlug', severity: 'error' });
    }

    if (!routeSet.has(page)) {
      addIssue({ page, type: 'tool-data', item: tool.slug, issue: 'tool detail route missing', severity: 'error' });
    }

    if (tool.rating != null && (typeof tool.rating !== 'number' || tool.rating < 0 || tool.rating > 5)) {
      addIssue({ page, type: 'tool-data', item: 'rating', issue: 'published rating is outside 0-5', severity: 'error' });
    }

    if (tool.icon?.startsWith('/') && !publicPathExists(tool.icon)) {
      addIssue({ page, type: 'icon', item: tool.icon, issue: 'icon file does not exist', severity: 'error' });
    }

    if (tool.icon === '/icons/ai-tools/generic-ai-tool.svg') {
      addIssue({
        page,
        type: 'icon',
        item: tool.name,
        issue: 'tool uses generic-ai-tool.svg placeholder',
        severity: 'needs-confirmation',
        note: 'Keep only if explicitly approved as a placeholder.'
      });
    }

    if (!tool.iconAlt?.startsWith(tool.name) || !/logo|标识/i.test(tool.iconAlt)) {
      addIssue({
        page,
        type: 'icon-alt',
        item: tool.iconAlt || '-',
        issue: 'iconAlt does not identify the tool and its logo/text fallback',
        severity: 'error'
      });
    }

    if (tool.domestic && tool.region !== 'domestic') {
      addIssue({ page, type: 'region', item: tool.name, issue: 'domestic tool does not use domestic region', severity: 'error' });
    }

    if (!tool.domestic && !['overseas', 'global'].includes(tool.region)) {
      addIssue({ page, type: 'region', item: tool.name, issue: 'overseas tool does not use overseas region', severity: 'error' });
    }

    if (tool.galleryTags != null && (!Array.isArray(tool.galleryTags) || !tool.galleryTags.length)) {
      addIssue({ page, type: 'tool-data', item: tool.name, issue: 'published gallery tags are empty or malformed', severity: 'error' });
    }
  }

  for (const guide of guides) {
    const page = `/guides/${guide.slug}`;
    for (const field of ['slug', 'title', 'categorySlug', 'outcome', 'excerpt', 'readTime', 'updatedAt']) {
      if (!guide[field]) addIssue({ page, type: 'guide-data', item: field, issue: 'missing required guide field', severity: 'error' });
    }
    if (!guideCategorySlugs.has(guide.categorySlug)) addIssue({ page, type: 'guide-data', item: guide.categorySlug, issue: 'invalid categorySlug', severity: 'error' });
    if (!routeSet.has(page)) addIssue({ page, type: 'guide-data', item: guide.slug, issue: 'guide route missing', severity: 'error' });
  }

  for (const video of videos) {
    const page = `/videos/${video.slug}`;
    for (const field of ['slug', 'title', 'categorySlug', 'description', 'duration', 'publishedAt', 'thumbnail']) {
      if (!video[field]) addIssue({ page, type: 'video-data', item: field, issue: 'missing required video field', severity: 'error' });
    }
    if (!categorySlugs.has(video.categorySlug)) addIssue({ page, type: 'video-data', item: video.categorySlug, issue: 'invalid categorySlug', severity: 'error' });
    if (!routeSet.has(page)) addIssue({ page, type: 'video-data', item: video.slug, issue: 'video route missing', severity: 'error' });
    if (video.thumbnail && !publicPathExists(video.thumbnail)) addIssue({ page, type: 'video-data', item: video.thumbnail, issue: 'thumbnail file missing', severity: 'error' });
    if (!/^\d{2}:\d{2}$/.test(video.duration || '')) addIssue({ page, type: 'video-data', item: video.duration, issue: 'video duration is not mm:ss', severity: 'warning' });
  }

  for (const comparison of comparisons) {
    const page = `/compare/${comparison.slug}`;
    for (const field of ['slug', 'title', 'summary']) {
      if (!comparison[field]) addIssue({ page, type: 'compare-data', item: field, issue: 'missing required comparison field', severity: 'error' });
    }
    if (!routeSet.has(page)) addIssue({ page, type: 'compare-data', item: comparison.slug, issue: 'comparison route missing', severity: 'error' });
    for (const name of comparison.tools || []) {
      if (!toolNames.has(name) && !allowedComparisonNames.has(name)) {
        addIssue({
          page,
          type: 'compare-data',
          item: name,
          issue: 'comparison references unknown tool name',
          severity: 'needs-confirmation'
        });
      }
    }
  }

  for (const category of categories) {
    if (!routeSet.has(`/categories/${category.slug}`)) {
      addIssue({ page: `/categories/${category.slug}`, type: 'category-data', item: category.name, issue: 'category route missing', severity: 'error' });
    }
  }

  for (const template of templates) {
    for (const field of ['slug', 'title', 'type', 'format']) {
      if (!template[field]) addIssue({ page: '/templates', type: 'template-data', item: field, issue: `template ${template.slug} missing field`, severity: 'error' });
    }
  }

  for (const model of aiModels) {
    if (!routeSet.has(`/ai-models/${model.slug}`)) {
      addIssue({ page: `/ai-models/${model.slug}`, type: 'model-data', item: model.slug, issue: 'model detail route missing', severity: 'error' });
    }
  }

  for (const slug of ['chatgpt', 'claude', 'gemini', 'deepseek', 'kimi', 'perplexity', 'microsoft-copilot', 'midjourney', 'runway', 'elevenlabs', 'canva-ai', 'notion-ai', 'cursor', 'doubao', 'tongyi-qianwen', 'wenxin-yiyan', 'tencent-yuanbao', 'xunfei-xinghuo', 'zhipu-qingyan', 'jimeng-ai', 'kling-ai', 'tongyi-wanxiang', 'capcut-ai', 'github-copilot', 'claude-code']) {
    if (!toolSlugs.has(slug)) {
      addIssue({ page: `/ai-tools/${slug}`, type: 'key-tool', item: slug, issue: 'key launch-check tool is missing from data', severity: 'error' });
    }
  }
}

function checkPlaceholderText(sourceFiles) {
  for (const file of sourceFiles) {
    const relativeFile = path.relative(projectRoot, file);
    if (relativeFile.startsWith(`tests${path.sep}`)) continue;
    const source = readFileSync(file, 'utf8');

    for (const { pattern, label } of placeholderPatterns) {
      if (!source.includes(pattern)) continue;

      const lines = source.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (!line.includes(pattern)) return;
        if (pattern === '占位' && /敏感.*替换.*占位符/.test(line)) return;

        const isFallbackOnly = /fallback|aria-label|button|placeholder/i.test(line);
        addIssue({
          page: relativeFile,
          type: 'content-placeholder',
          item: label,
          issue: `source contains a ${label}`,
          severity: isFallbackOnly ? 'needs-confirmation' : 'warning',
          note: `line ${index + 1}; verify whether this is visible front-end copy or only a fallback/control label.`
        });
      });
    }
  }
}

function checkSeo(routeSet, sourceFiles) {
  if (!existsSync(path.join(appDir, 'robots.js'))) {
    addIssue({ page: '/robots.txt', type: 'seo', item: 'robots.js', issue: 'robots route file is missing', severity: 'error' });
  }
  if (!existsSync(path.join(appDir, 'sitemap.js'))) {
    addIssue({ page: '/sitemap.xml', type: 'seo', item: 'sitemap.js', issue: 'sitemap route file is missing', severity: 'error' });
  }

  const sitemapRoutes = new Set(sitemap().map(entry => new URL(entry.url).pathname.replace(/\/+$/, '') || '/'));
  for (const route of routeSet) {
    if (!sitemapRoutes.has(route)) {
      addIssue({ page: route, type: 'seo', item: 'sitemap', issue: 'route missing from generated sitemap XML', severity: 'error' });
    }
  }

  const pageFiles = sourceFiles.filter((file) => file.endsWith(`${path.sep}page.js`));
  for (const file of pageFiles) {
    const source = readFileSync(file, 'utf8');
    const relativeFile = path.relative(projectRoot, file);
    if (/permanentRedirect\(\s*['"][^'"]+['"]\s*\)/.test(source)) continue;
    const hasMetadata = source.includes('export const metadata') || source.includes('export function generateMetadata') || source.includes('export async function generateMetadata');
    if (!hasMetadata) {
      addIssue({
        page: relativeFile,
        type: 'seo',
        item: 'metadata',
        issue: 'page file does not export metadata/generateMetadata',
        severity: 'warning',
        note: 'Some nested utility pages may rely on layout metadata; confirm before adding metadata.'
      });
    }
  }
}

function checkStructuralCss(sourceFiles) {
  const cssPath = path.join(appDir, 'globals.css');
  const css = existsSync(cssPath) ? readFileSync(cssPath, 'utf8') : '';

  const requiredCssSnippets = [
    { item: 'site footer', snippet: '.site-footer', note: 'Footer styles should exist globally.' },
    { item: 'tool detail mobile collapse', snippet: '@media (max-width: 1024px)', note: 'Detail layouts need a mobile breakpoint.' },
    { item: 'video player ratio', snippet: 'aspect-ratio: 16 / 9', note: 'Video player/card should keep 16:9.' },
    { item: 'site container variables', snippet: '--site-max-width', note: 'Containers should share the site width variables.' }
  ];

  for (const { item, snippet, note } of requiredCssSnippets) {
    if (!css.includes(snippet)) {
      addIssue({
        page: 'src/app/globals.css',
        type: 'responsive/static-check',
        item,
        issue: `CSS snippet not found: ${snippet}`,
        severity: 'warning',
        note
      });
    }
  }

  const header = sourceFiles.find((file) => file.endsWith(`${path.sep}Header.jsx`));
  const footer = sourceFiles.find((file) => file.endsWith(`${path.sep}Footer.jsx`));
  if (!header) addIssue({ page: 'src/components/Header.jsx', type: 'structure', item: 'Header', issue: 'Header component missing', severity: 'error' });
  if (!footer) addIssue({ page: 'src/components/Footer.jsx', type: 'structure', item: 'Footer', issue: 'Footer component missing', severity: 'error' });
}

function summarizeIssues() {
  return issues.reduce((summary, issue) => {
    summary[issue.severity] = (summary[issue.severity] || 0) + 1;
    return summary;
  }, {});
}

function escapeCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function issueTable(rows) {
  const columns = ['page', 'type', 'item', 'issue', 'severity', 'fixed', 'note'];
  const header = `| ${columns.join(' | ')} |`;
  const divider = `| ${columns.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${columns.map((column) => escapeCell(row[column])).join(' | ')} |`);
  return [header, divider, ...body].join('\n');
}

export async function runSiteAudit() {
const routeSet = collectAuditRoutes();
const sourceFiles = listFiles(srcDir);
const linkOptions = { routes: routeSet, publicDir, redirects: await collectAuditRedirects(), generatedAssets: collectGeneratedAssets() };
issues.length = 0;

checkRouteCoverage(routeSet, linkOptions);
checkNavigation(linkOptions);
checkStaticLinks(linkOptions, sourceFiles);
checkDataIntegrity(routeSet);
checkPlaceholderText(sourceFiles);
checkSeo(routeSet, sourceFiles);
checkStructuralCss(sourceFiles);

const summary = summarizeIssues();
const report = [
  '# Site Audit Report',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Scope',
  '',
  '- Homepage, list pages, detail pages, routes, static internal links, data integrity, icons, SEO files, placeholder text, and static responsive hooks.',
  '- This audit script does not change UI, data, routes, or SEO implementation.',
  '',
  '## Summary',
  '',
  `- Generated routes: ${routeSet.size}`,
  `- Static routes in data: ${staticRoutes.length}`,
  `- Tools: ${tools.length}`,
  `- Guides: ${guides.length}`,
  `- Models: ${aiModels.length}`,
  `- Videos: ${videos.length}`,
  `- Comparisons: ${comparisons.length}`,
  `- Templates: ${templates.length}`,
  `- Errors: ${summary.error || 0}`,
  `- Warnings: ${summary.warning || 0}`,
  `- Needs confirmation: ${summary['needs-confirmation'] || 0}`,
  '',
  '## Requested URL Check',
  '',
  '| Requested | Current generated route | Status | Note |',
  '| --- | --- | --- | --- |',
  ...requestedCanonicalChecks.map((row) => {
    const result = classifyInternalHref(row.requested, linkOptions);
    const status = result.valid ? (result.kind === 'redirect' ? 'Redirect' : 'OK') : 'Missing';
    return `| ${escapeCell(row.requested)} | ${escapeCell(result.target)} | ${status} | ${escapeCell(row.note)} |`;
  }),
  '',
  '## Issue Table',
  '',
  issues.length ? issueTable(issues) : '- No issues found.',
  '',
  '## Manual Confirmation Queue',
  '',
  ...(issues
    .filter((issue) => issue.severity === 'needs-confirmation')
    .map((issue) => `- ${issue.page}: ${issue.issue} (${issue.note || issue.item})`) || []),
  ...(issues.some((issue) => issue.severity === 'needs-confirmation') ? [] : ['- None']),
  '',
  '## Verification Commands',
  '',
  '- npm run build: pending',
  '- npm test: pending',
  '- npm run lint: pending'
].join('\n');

return { report, summary, issues: [...issues], counts: { routes: routeSet.size, tools: tools.length, guides: guides.length, models: aiModels.length } };
}

async function main() {
const { report, summary } = await runSiteAudit();
const target = process.argv[2] ? path.resolve(process.argv[2]) : reportPath;
mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, report, 'utf8');
console.log(`Site audit report written to ${target}`);
console.log(`errors=${summary.error || 0} warnings=${summary.warning || 0} needs-confirmation=${summary['needs-confirmation'] || 0}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
