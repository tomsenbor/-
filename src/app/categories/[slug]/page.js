import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideCard, ToolCard } from '../../../components/Cards.jsx';
import { categories, getCategory, guides, tools } from '../../../lib/site-data.mjs';
import { pageMetadata, topicCategoryMetaDescription } from '../../../lib/seo.mjs';

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return pageMetadata({
    title: category.name,
    description: topicCategoryMetaDescription(category),
    path: `/categories/${category.slug}`
  });
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const isSubtitleCategory = category.slug === 'ai-subtitle';
  const categoryTools = tools.filter((tool) => (
    tool.categorySlug === category.slug || (isSubtitleCategory && tool.slug === 'capcut-ai')
  ));
  const categoryGuides = guides.filter((guide) => guide.categorySlug === category.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-black text-accent">分类</p>
      <h1 className="mt-3 text-4xl font-black text-ink">{category.name}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{category.description}</p>
      {isSubtitleCategory ? (
        <section className="mt-8 max-w-3xl" aria-labelledby="subtitle-workflow-title">
          <h2 id="subtitle-workflow-title" className="text-2xl font-black text-ink">从自动识别到发布前校对</h2>
          <p className="mt-4 leading-8 text-muted">
            如果你要给口播、访谈或短视频添加字幕，可以从剪映AI的自动字幕功能开始。
            自动识别结果只是草稿：人名、术语、数字和多人对话仍需对照原音检查。
            下面将工具入口与跟做教程放在一起，方便完成识别、校对和导出前检查。
          </p>
          <ol className="mt-4 list-decimal space-y-3 pl-6 leading-8 text-muted">
            <li><strong className="text-ink">准备原始素材：</strong>选一段声音清楚的短片，保留原音，并整理人名与专业词汇。</li>
            <li><strong className="text-ink">生成并校对字幕：</strong>在工具的当前界面中找到字幕识别功能，逐句核对遗漏、错字、说话人和出现时机。</li>
            <li><strong className="text-ink">检查最终视频：</strong>播放导出结果，确认字幕不遮挡主体、长句断行可读，文字与原音同步。</li>
          </ol>
          <h3 className="mt-6 text-lg font-bold text-ink">按你的交付需求检查</h3>
          <ul className="mt-3 list-disc space-y-2 pl-6 leading-8 text-muted">
            <li>只发布视频：检查最终画面中字幕的字号、对比度和位置。</li>
            <li>需要单独的字幕文件：先确认当前版本是否支持所需格式，再安排后续流程。</li>
            <li>需要翻译字幕：先修正原文，再逐句核对译文中的专有名词和意思。</li>
          </ul>
        </section>
      ) : null}
      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-black text-ink">相关工具</h2>
            <Link href="/ai-tools" className="text-sm font-bold text-brand">全部工具</Link>
          </div>
          <div className="grid gap-5">{categoryTools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}</div>
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-black text-ink">相关教程</h2>
            <Link href="/guides" className="text-sm font-bold text-brand">全部教程</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">{categoryGuides.map((guide) => <GuideCard key={guide.slug} guide={guide} />)}</div>
        </section>
      </div>
    </div>
  );
}
