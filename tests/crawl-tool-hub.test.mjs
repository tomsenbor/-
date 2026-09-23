import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { getAllRoutes } from '../src/lib/site-data.mjs';

test('tool breadcrumbs link to the existing canonical tool hub', () => {
  const source = readFileSync(new URL('../src/app/ai-tools/[slug]/page.js', import.meta.url), 'utf8');
  const breadcrumb = source.match(/breadcrumbJsonLd\(\[([\s\S]*?)\]\)/)?.[1];
  assert.ok(breadcrumb, 'tool detail must expose breadcrumbs');
  const parent = breadcrumb.match(/name: 'AI工具库', href: '([^']+)'/)?.[1];
  assert.ok(getAllRoutes().includes(parent), `breadcrumb parent must exist in canonical routes: ${parent}`);
  assert.equal(parent, '/ai-tools');
});

test('legacy tools entry has a permanent redirect and stays out of sitemap routes', () => {
  const routeUrl = new URL('../src/app/tools/page.js', import.meta.url);
  assert.ok(existsSync(routeUrl), 'legacy /tools must resolve instead of returning 404');
  const source = readFileSync(routeUrl, 'utf8');
  assert.match(source, /permanentRedirect\('\/ai-tools'\)/);
  assert.ok(!getAllRoutes().includes('/tools'));
});
