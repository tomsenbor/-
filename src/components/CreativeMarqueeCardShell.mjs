import { createElement } from 'react';
import Link from 'next/link.js';

export const creativeMarqueeRowConfigs = [
  { id: 'creative-row-1', direction: 'right', duration: '28s', offset: 0 },
  { id: 'creative-row-2', direction: 'left', duration: '32s', offset: 3 },
  { id: 'creative-row-3', direction: 'right', duration: '36s', offset: 6 }
];

export function isSemanticCreativeCard(rowIndex, itemIndex, toolsPerRow) {
  return rowIndex === 0 && itemIndex < toolsPerRow;
}

function rotateTools(tools, offset) {
  if (!tools.length) return [];
  const normalizedOffset = offset % tools.length;
  return [...tools.slice(normalizedOffset), ...tools.slice(0, normalizedOffset)];
}

export function createCreativeMarqueeRows(tools, { mounted = false } = {}) {
  const showcaseTools = tools.slice(0, 10);

  return creativeMarqueeRowConfigs.map((config, rowIndex) => {
    if (!mounted) {
      return {
        ...config,
        cards: rowIndex === 0
          ? showcaseTools.map((tool) => ({ tool, isDecorative: false }))
          : []
      };
    }

    const rowTools = rotateTools(showcaseTools, config.offset);
    const doubledTools = [...rowTools, ...rowTools];

    return {
      ...config,
      cards: doubledTools.map((tool, itemIndex) => ({
        tool,
        isDecorative: !isSemanticCreativeCard(rowIndex, itemIndex, rowTools.length)
      }))
    };
  });
}

export function CreativeMarqueeCardShell({
  children,
  className,
  href,
  isDecorative = false
}) {
  if (isDecorative) {
    return createElement('div', {
      'aria-hidden': 'true',
      className,
      inert: true
    }, children);
  }

  return createElement(Link, { className, href }, children);
}
