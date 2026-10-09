import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import postcss from 'postcss';

const comparisonCss = readFileSync(new URL('../src/app/compare/[slug]/page.module.css', import.meta.url), 'utf8');

// Resolve the existing equal-specificity rules, including !important and media order.
function declarationAt(css, selector, property, width) {
  let result;
  postcss.parse(css).walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.type !== 'atrule' || parent.name !== 'media') continue;
      const min = parent.params.match(/min-width:\s*(\d+)px/);
      const max = parent.params.match(/max-width:\s*(\d+)px/);
      if ((min && width < Number(min[1])) || (max && width > Number(max[1]))) return;
    }
    rule.walkDecls(property, (decl) => {
      if (!result?.important || decl.important) result = decl;
    });
  });
  return result?.value;
}

test('mobile comparison main column is not squeezed by the important desktop grid', () => {
  const shell = '.compareTarget .compareDocShell';
  assert.equal(declarationAt(comparisonCss, shell, 'display', 390), 'block');
  assert.equal(declarationAt(comparisonCss, shell, 'width', 390), '100%');
  assert.equal(declarationAt(comparisonCss, shell, 'max-width', 390), '100%');
  assert.equal(declarationAt(comparisonCss, shell, 'display', 1440), 'grid');
});

test('comparison side directory is hidden only at the existing mobile breakpoint', () => {
  const toc = '.compareTarget .compareDocRight';
  assert.equal(declarationAt(comparisonCss, toc, 'display', 390), 'none');
  assert.equal(declarationAt(comparisonCss, toc, 'display', 1440), 'block');
});

test('guide showcase uses a scoped single-column override for small screens', () => {
  const styleUrl = new URL('../src/components/GuideListShowcase.module.css', import.meta.url);
  assert.ok(existsSync(styleUrl), 'mobile correction must not change global CSS');
  const css = readFileSync(styleUrl, 'utf8');
  const component = readFileSync(new URL('../src/components/GuideListShowcase.jsx', import.meta.url), 'utf8');
  assert.match(component, /import styles from '\.\/GuideListShowcase\.module\.css'/);
  assert.match(component, /styles\.responsiveShowcase/);
  for (const grid of ['featured', 'group']) {
    const selector = `.responsiveShowcase :global(.guide-list-${grid}-grid)`;
    assert.equal(declarationAt(css, selector, 'grid-template-columns', 390), 'minmax(0, 1fr)');
    assert.equal(declarationAt(css, selector, 'grid-template-columns', 1440), undefined);
  }
});

test('model content grid can shrink below the table intrinsic width', () => {
  const css = readFileSync(new URL('../src/app/ai-models/ai-models.module.css', import.meta.url), 'utf8');
  assert.equal(declarationAt(css, '.contentShell', 'grid-template-columns', 390), 'minmax(0, 1fr)');
  assert.equal(declarationAt(css, '.modelTableScroller', 'overflow-x', 390), 'auto');
  assert.equal(declarationAt(css, '.modelTable', 'min-width', 390), '1180px');
});
