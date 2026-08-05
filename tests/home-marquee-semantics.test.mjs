import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import * as marqueeStructure from '../src/components/CreativeMarqueeCardShell.mjs';

const {
  CreativeMarqueeCardShell,
  createCreativeMarqueeRows,
  creativeMarqueeRowConfigs
} = marqueeStructure;

const tools = [
  ['midjourney', 'Midjourney', '高质量图片生成'],
  ['runway', 'Runway', 'AI视频生成和创意剪辑'],
  ['elevenlabs', 'ElevenLabs', 'AI配音和多语言旁白'],
  ['canva-ai', 'Canva AI', '海报、PPT、社媒图片和模板设计'],
  ['notion-ai', 'Notion AI', '知识库、项目笔记和团队文档'],
  ['cursor', 'Cursor', 'AI写代码和项目开发'],
  ['jimeng-ai', '即梦AI', 'AI图片和短视频生成'],
  ['kling-ai', '可灵AI', 'AI短视频和镜头生成'],
  ['tongyi-wanxiang', '通义万相', 'AI图片、海报和商品图素材'],
  ['capcut-ai', '剪映AI', '短视频剪辑、字幕和模板制作']
].map(([slug, name, summary]) => ({ slug, name, summary }));

function renderRows(rows) {
  const cards = rows.flatMap((row) => row.cards.map(({ tool, isDecorative }, index) => createElement(
    CreativeMarqueeCardShell,
    {
      key: `${row.id}-${tool.slug}-${index}`,
      href: `/ai-tools/${tool.slug}`,
      className: `creative-marquee-card ${isDecorative ? 'is-clone' : ''}`.trim(),
      isDecorative
    },
    createElement('span', { className: 'creative-card-name' }, tool.name),
    createElement('span', { className: 'creative-card-summary' }, tool.summary)
  )));

  return renderToStaticMarkup(createElement(Fragment, null, ...cards));
}

test('server phase renders one real tool group without decorative copy content', () => {
  assert.equal(typeof createCreativeMarqueeRows, 'function', 'marquee should expose deterministic server and mounted render phases');

  const rows = createCreativeMarqueeRows(tools, { mounted: false });
  const cards = rows.flatMap((row) => row.cards);
  const html = renderRows(rows);
  const linkedUrls = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map((match) => match[1]);
  const renderedNames = [...html.matchAll(/class="creative-card-name">([^<]+)</g)].map((match) => match[1]);
  const renderedSummaries = [...html.matchAll(/class="creative-card-summary">([^<]+)</g)].map((match) => match[1]);

  assert.equal(rows.length, 3, 'SSR should reserve all three track shells');
  assert.deepEqual(rows.map((row) => row.cards.length), [10, 0, 0]);
  assert.equal(cards.length, 10, 'SSR should render only ten real cards');
  assert.deepEqual(linkedUrls, tools.map((tool) => `/ai-tools/${tool.slug}`));
  assert.deepEqual(renderedNames, tools.map((tool) => tool.name));
  assert.deepEqual(renderedSummaries, tools.map((tool) => tool.summary));
  assert.doesNotMatch(html, /is-clone|aria-hidden="true"|\sinert(?:="")?/);
});

test('mounted phase restores sixty visual cards with fifty inert non-link copies', () => {
  assert.equal(typeof createCreativeMarqueeRows, 'function', 'marquee should expose deterministic server and mounted render phases');

  const rows = createCreativeMarqueeRows(tools, { mounted: true });
  const cards = rows.flatMap((row) => row.cards);
  const html = renderRows(rows);
  const linkedUrls = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map((match) => match[1]);
  const decorativeCards = [...html.matchAll(/<div\b(?=[^>]*aria-hidden="true")(?=[^>]*\sinert(?:="")?)(?=[^>]*creative-marquee-card is-clone)[^>]*>(.*?)<\/div>/g)];

  assert.deepEqual(rows.map((row) => row.cards.length), [20, 20, 20]);
  assert.equal(cards.length, 60);
  assert.deepEqual(linkedUrls, tools.map((tool) => `/ai-tools/${tool.slug}`));
  assert.equal(decorativeCards.length, 50);

  for (const [, content] of decorativeCards) {
    assert.doesNotMatch(content, /<a\b|href=|tabindex=/, 'decorative copies must not be navigable or focusable');
  }
});

test('marquee tracks retain the locked order, direction and duration configuration', () => {
  assert.deepEqual(creativeMarqueeRowConfigs, [
    { id: 'creative-row-1', direction: 'right', duration: '28s', offset: 0 },
    { id: 'creative-row-2', direction: 'left', duration: '32s', offset: 3 },
    { id: 'creative-row-3', direction: 'right', duration: '36s', offset: 6 }
  ]);

  const mountedRows = createCreativeMarqueeRows(tools, { mounted: true });
  assert.deepEqual(mountedRows[0].cards.slice(0, 10).map(({ tool }) => tool.slug), tools.map((tool) => tool.slug));
});

test('local marquee styles reserve track height and disable pointer events on copies', () => {
  const stylesUrl = new URL('../src/components/CreativeToolsShowcase.module.css', import.meta.url);
  assert.ok(existsSync(stylesUrl), 'marquee should reserve hydration space in a component-scoped stylesheet');

  const styles = readFileSync(stylesUrl, 'utf8');
  assert.match(styles, /\.rowSlot\s*\{[^}]*min-height:/s);
  assert.match(styles, /\.decorativeCard\s*\{[^}]*pointer-events:\s*none/s);
});
