import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import sitemap from '../src/app/sitemap.js';
import * as guideContent from '../src/lib/guide-content.mjs';
import * as siteData from '../src/lib/site-data.mjs';

const { categories, SITE_URL } = siteData;

test('category learning-path links point to the existing assistant section on the guide hub', () => {
  const source = readFileSync(new URL('../src/components/GuideListShowcase.jsx', import.meta.url), 'utf8');
  const pathCard = source.slice(source.indexOf('const pathCard'), source.indexOf('const categoryAccent'));
  assert.match(pathCard, /href: '\/guides#assistant'/);
  assert.ok(guideContent.getGuidesByCategory('ai-assistant').length > 0);
});

test('sitemap includes every generated guide detail route', () => {
  const sitemapUrls = new Set(sitemap().map((entry) => entry.url));

  for (const guide of guideContent.guides) {
    assert.ok(
      sitemapUrls.has(`${SITE_URL}/guides/${guide.slug}`),
      `/guides/${guide.slug} should be discoverable through sitemap`
    );
  }
});

test('guide hub discovery data links every public guide category once', () => {
  const links = guideContent.guideDiscoveryLinks;

  assert.ok(Array.isArray(links), 'guideDiscoveryLinks should be available to the guide hub');
  assert.equal(links.length, guideContent.guideCategories.length);
  assert.equal(new Set(links.map((link) => link.href)).size, links.length);

  for (const category of guideContent.guideCategories) {
    const link = links.find((item) => item.href === `/guides/category/${category.slug}`);
    assert.ok(link, `${category.slug} should have a guide category hub link`);
    assert.equal(link.count, guideContent.getGuidesByCategory(category.slug).length);
  }
});

test('guide hub discovery data gives every combined topic page an inbound link', () => {
  const links = guideContent.topicDiscoveryLinks;

  assert.ok(Array.isArray(links), 'topicDiscoveryLinks should be available to the guide hub');
  assert.equal(links.length, categories.length);
  assert.equal(new Set(links.map((link) => link.href)).size, links.length);

  for (const category of categories) {
    assert.ok(
      links.some((link) => link.href === `/categories/${category.slug}`),
      `/categories/${category.slug} should have a contextual inbound link`
    );
  }
});

test('citation targets provide canonical copy-ready links to original site resources', () => {
  const targets = siteData.citationTargets;

  assert.ok(Array.isArray(targets), 'citationTargets should support organic attribution links');
  assert.equal(targets.length, 3);
  assert.equal(new Set(targets.map((target) => target.url)).size, targets.length);

  for (const target of targets) {
    assert.match(target.url, /^https:\/\/aixiaolvtools\.com\//);
    assert.ok(target.label.length >= 4);
    assert.equal(
      target.html,
      `<a href="${target.url}">${target.label}</a>`,
      `${target.id} should expose a consistent copy-ready citation`
    );
  }
});
