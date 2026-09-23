import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site-data.mjs';

export function buildCanonicalUrl(path = '/') {
  const normalizedPath = path === '/' ? '/' : `/${path.replace(/^\/+/, '')}`;
  return new URL(normalizedPath, SITE_URL).toString();
}

function extendShortDescription(description, additionalContext) {
  const value = String(description || '').trim();
  if (value.length >= 70) return value;
  return `${value}${value && !/[。！？.!?]$/.test(value) ? '。' : ''}${additionalContext}`;
}

export function toolMetaDescription(tool) {
  return extendShortDescription(
    tool.summary || tool.description,
    `了解${tool.name}的主要功能、适用任务与使用方式，并参考教程、相关工具和官方入口，结合自己的需求判断是否适合。`
  );
}

export function categoryMetaDescription(category) {
  return extendShortDescription(
    category.description,
    `查看${category.name}中的代表工具、核心能力和适用场景，并结合相关教程了解如何按任务筛选和开始使用。`
  );
}

export function topicCategoryMetaDescription(category) {
  return extendShortDescription(
    category.description,
    `查看${category.name}相关工具的核心能力、适用人群和使用场景，并结合实用教程与筛选入口，按当前任务找到可开始尝试的方案。`
  );
}

export function guideCategoryMetaDescription(category) {
  return extendShortDescription(
    category.description,
    `查看${category.name}的教程、操作步骤、提示词示例与常见问题，按学习目标找到可跟做的入门或进阶内容。`
  );
}

export function comparisonMetaDescription(comparison) {
  return extendShortDescription(
    comparison.summary,
    `对照${comparison.tools.join('与')}在主要能力、适用场景、上手方式和使用成本方面的差异，结合实际任务判断如何选择。`
  );
}

export function guideMetaDescription(guide) {
  return extendShortDescription(
    guide.excerpt,
    `按步骤了解准备事项、提示词示例、操作流程与常见问题，并通过结果检查把教程应用到真实任务。`
  );
}

export function modelMetaDescription(model, vendorName) {
  return extendShortDescription(
    `${model.name} 是 ${vendorName || '厂商'} 的 ${model.family} 模型。查看官方模型 ID、生命周期、已核实参数、价格与字段级来源。`,
    `结合任务适配、访问方式与版本状态了解适用方向；易变参数均标注核查时间和可追溯来源。`
  );
}

export function videoMetaTitle(title) {
  return `${title}：视频教程与操作演示`;
}

export function videoMetaDescription(title, description) {
  return extendShortDescription(
    description,
    `观看${title}的操作演示，了解关键步骤、常见问题和结果检查方法，并按自己的使用任务跟着视频完成练习。`
  );
}

export const ABOUT_META_DESCRIPTION =
  '了解 AI效率工具库的内容定位、人工核查原则与更新机制，查看我们如何区分 AI 工具和底层模型，并通过教程、评测和真实场景案例帮助中文用户选择合适的效率工具。';

export const PRIVACY_META_DESCRIPTION =
  '查看 AI效率工具库关于信息收集、联系邮件、第三方链接和隐私说明更新方式的政策。本站当前不提供用户账号，也不会通过页面表单将填写内容上传到站点数据库。';

export function pageMetadata({ title, description = SITE_DESCRIPTION, path = '/', image = '/og-image.svg', appendSiteName = true }) {
  const fullTitle = appendSiteName && title !== SITE_NAME ? `${title} | ${SITE_NAME}` : title;
  const canonical = buildCanonicalUrl(path);

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
      locale: 'zh_CN',
      type: 'website'
    }
  };
}

export function buildSitemapXml(routes) {
  const urls = routes
    .map((route) => {
      return [
        '  <url>',
        `    <loc>${buildCanonicalUrl(route)}</loc>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.7</priority>',
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.href)
    }))
  };
}

export function articleJsonLd(article, path) {
  const datePublished = article.publishedAt || article.updatedAt;
  const dateModified = article.updatedAt || datePublished;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    author: { '@type': 'Organization', name: article.author || SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
    datePublished,
    dateModified,
    mainEntityOfPage: buildCanonicalUrl(path)
  };
}

export function faqJsonLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  };
}

function toIsoDuration(duration = '') {
  const value = String(duration).trim();
  const colonMatch = value.match(/^(\d{1,2}):(\d{2})$/);
  if (colonMatch) {
    return `PT${Number(colonMatch[1])}M${Number(colonMatch[2])}S`;
  }

  const zhMatch = value.match(/(?:(\d+)\s*分)?\s*(?:(\d+)\s*秒)?/);
  if (zhMatch && (zhMatch[1] || zhMatch[2])) {
    return `PT${Number(zhMatch[1] || 0)}M${Number(zhMatch[2] || 0)}S`;
  }

  return undefined;
}

export function videoJsonLd(video, path) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.transcript,
    thumbnailUrl: [buildCanonicalUrl(video.thumbnail)],
    uploadDate: video.publishedAt,
    embedUrl: video.embedUrl || buildCanonicalUrl(path)
  };

  const duration = toIsoDuration(video.duration);
  if (duration) data.duration = duration;
  if (video.videoUrl) data.contentUrl = buildCanonicalUrl(video.videoUrl);

  return data;
}
