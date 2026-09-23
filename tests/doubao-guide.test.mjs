import test from 'node:test';
import assert from 'node:assert/strict';
import { getGuide, getGuideContext } from '../src/lib/guide-content.mjs';

test('Doubao tutorial resolves its actual tool and task-specific content', () => {
  const guide = getGuide('doubao-xiaohongshu-copywriting');
  assert.equal(guide.toolSlug, 'doubao');
  assert.ok(getGuideContext(guide).relatedTools.some((tool) => tool.slug === 'doubao'));
  assert.ok(guide.tutorialContent.overview.every((text) => !text.includes('让你用 豆包AI 怎么')));
  assert.ok(guide.tutorialContent.steps.some((step) => step.title.includes('事实')));
  assert.ok(guide.tutorialContent.steps.some((step) => step.title.includes('标题')));
  assert.ok(guide.tutorialContent.steps.some((step) => step.title.includes('口播')));
});
