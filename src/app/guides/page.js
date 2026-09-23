import { Section } from '../../components/Cards.jsx';
import { DiscoveryDirectory } from '../../components/DiscoveryDirectory.jsx';
import { GuideListShowcase } from '../../components/GuideListShowcase.jsx';
import {
  guideDiscoveryLinks,
  guides,
  topicDiscoveryLinks
} from '../../lib/guide-content.mjs';
import { pageMetadata } from '../../lib/seo.mjs';

export const metadata = pageMetadata({
  title: 'AI工具教程',
  description: '浏览 ChatGPT、Claude、Gemini 以及 AI 写作、办公、视频和编程教程，查看操作步骤、提示词示例与常见问题，按学习目标找到可跟做的入门和进阶内容。',
  path: '/guides'
});

export default function GuidesPage() {
  return (
    <Section eyebrow="Guides" title="AI工具教程" description="提供 ChatGPT、Claude、Gemini 及国内外 AI 工具的中文教程，内容持续更新。">
      <DiscoveryDirectory
        eyebrow="Browse by topic"
        title="按教程主题浏览"
        description="先进入与你当前任务对应的主题，再查看同类教程与连续学习路径。"
        links={guideDiscoveryLinks}
      />
      <GuideListShowcase guides={guides} />
      <DiscoveryDirectory
        eyebrow="Tools and guides"
        title="工具与教程专题"
        description="按同一任务同时查看工具和教程，减少在不同栏目之间来回查找。"
        links={topicDiscoveryLinks}
        compact
      />
    </Section>
  );
}
