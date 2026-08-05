'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CreativeMarqueeCardShell,
  createCreativeMarqueeRows
} from './CreativeMarqueeCardShell.mjs';
import styles from './CreativeToolsShowcase.module.css';

const categoryLabels = {
  'ai-image': '文生图',
  'ai-video': '视频生成',
  'ai-voice': '音频',
  'ai-design': '设计',
  'ai-office': '协作',
  'ai-coding': '编程',
  'ai-subtitle': '字幕'
};

const iconSources = {
  midjourney: { iconType: 'local', icon: '/icons/ai-tools/midjourney.svg' },
  runway: { iconType: 'local', icon: '/icons/ai-tools/runway.svg' },
  elevenlabs: { iconType: 'local', icon: '/icons/ai-tools/elevenlabs.svg' },
  'canva-ai': { iconType: 'local', icon: '/icons/ai-tools/canva-ai.svg' },
  'notion-ai': { iconType: 'local', icon: '/icons/ai-tools/notion-ai.svg' },
  cursor: { iconType: 'local', icon: '/icons/ai-tools/cursor.svg' },
  'jimeng-ai': { iconType: 'local', icon: '/brand-icons/current/jimeng-ai.png' },
  'kling-ai': { iconType: 'local', icon: '/brand-icons/current/kling-ai.png' },
  'tongyi-wanxiang': { iconType: 'local', icon: '/brand-icons/current/tongyi-wanxiang.png' },
  'capcut-ai': { iconType: 'local', icon: '/brand-icons/current/capcut-ai.png' }
};

function getToolTag(tool) {
  if (categoryLabels[tool.categorySlug]) return categoryLabels[tool.categorySlug];
  if (tool.domestic) return '国内工具';
  return '海外工具';
}

function getToolSummary(tool) {
  return tool.bestFor || tool.summary || 'AI 创作工具';
}

function CreativeToolCard({ tool, brokenIcons, isDecorative = false, setBrokenIcons }) {
  const iconSource = tool.icon
    ? { iconType: 'local', icon: tool.icon }
    : iconSources[tool.slug];
  const hasLocalIcon = iconSource?.iconType === 'local' && !brokenIcons[tool.slug];
  const tag = getToolTag(tool);

  return (
    <CreativeMarqueeCardShell
      href={`/ai-tools/${tool.slug}`}
      className={`creative-marquee-card ${isDecorative ? `is-clone ${styles.decorativeCard}` : ''}`}
      isDecorative={isDecorative}
    >
      <span className="creative-card-highlight" aria-hidden="true" />
      <span className="creative-card-topline">
        <span className="creative-card-logo-wrap">
          {hasLocalIcon ? (
            <img
              src={iconSource.icon}
              alt={tool.iconAlt || `${tool.name} logo`}
              loading="lazy"
              className="creative-card-logo"
              onError={() => setBrokenIcons((current) => ({ ...current, [tool.slug]: true }))}
            />
          ) : (
            <span className="creative-card-letter" aria-hidden="true">
              {tool.logo || tool.name.slice(0, 1)}
            </span>
          )}
        </span>
        <span className="creative-card-tag">{tag}</span>
      </span>
      <span className="creative-card-name">{tool.name}</span>
      <span className="creative-card-summary">{getToolSummary(tool)}</span>
      <span className="creative-card-action">查看教程</span>
    </CreativeMarqueeCardShell>
  );
}

export function CreativeToolsShowcase({ tools = [] }) {
  const showcaseRef = useRef(null);
  const [brokenIcons, setBrokenIcons] = useState({});
  const [isMounted, setMounted] = useState(false);
  const [isInView, setInView] = useState(false);
  const showcaseTools = useMemo(() => tools.slice(0, 10), [tools]);
  const showcaseRows = useMemo(
    () => createCreativeMarqueeRows(showcaseTools, { mounted: isMounted }),
    [isMounted, showcaseTools]
  );

  useEffect(() => {
    const node = showcaseRef.current;
    if (!node) return undefined;

    const hasIntersectionObserver = 'IntersectionObserver' in window;
    const mountFrame = window.requestAnimationFrame(() => {
      setMounted(true);
      if (!hasIntersectionObserver) setInView(true);
    });

    if (!hasIntersectionObserver) return () => window.cancelAnimationFrame(mountFrame);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting && entry.intersectionRatio > 0.15);
      },
      { threshold: [0, 0.15] }
    );

    observer.observe(node);
    return () => {
      window.cancelAnimationFrame(mountFrame);
      observer.disconnect();
    };
  }, []);

  if (!showcaseTools.length) return null;

  return (
    <div
      ref={showcaseRef}
      className={`creative-tools-showcase ${isMounted && isInView ? 'is-in-view' : ''}`}
      data-mounted={isMounted ? 'true' : 'false'}
      aria-label="AI 创作工具动态卡片墙"
    >
      {showcaseRows.map((row) => (
        <div
          key={row.id}
          className={`creative-tools-row creative-tools-row-${row.direction} ${styles.rowSlot}`}
          style={{ '--marquee-duration': row.duration }}
        >
          <div className="creative-tools-marquee">
            {row.cards.map(({ tool, isDecorative }, index) => (
              <CreativeToolCard
                key={`${row.id}-${tool.slug}-${index}`}
                tool={tool}
                brokenIcons={brokenIcons}
                isDecorative={isDecorative}
                setBrokenIcons={setBrokenIcons}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
