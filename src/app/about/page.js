import Link from 'next/link';
import { ABOUT_META_DESCRIPTION, pageMetadata } from '../../lib/seo.mjs';

export const metadata = pageMetadata({ title: '关于我们', description: ABOUT_META_DESCRIPTION, path: '/about' });

export default function AboutPage() {
  return (
    <div className="static-page static-page-container about-page">
      <h1 className="text-4xl font-black text-ink">关于我们</h1>
      <div className="prose-lite mt-6 rounded-lg border border-line bg-white p-6 shadow-soft">
        <p>AI效率工具库是面向中文用户的 AI 工具教程和视频解说项目，重点服务新手、自媒体人、学生、办公人群和独立站卖家。</p>
        <p>本站内容结构强调人工测试、截图、视频演示和真实使用体验，不以低质量采集内容填充页面。</p>
        <section>
          <h2>数据核查原则</h2>
          <p>我们优先参考官网、官方帮助中心、价格页、模型文档和发布公告，并通过实际体验与人工核查整理信息。无法确认的内容会明确标注状态，不用推测值填充。</p>
        </section>
        <section>
          <h2>AI 工具与 AI 模型</h2>
          <p>AI 工具是面向用户的产品或应用，例如 ChatGPT、Cursor 和 Midjourney；AI 模型是支撑这些产品的底层能力，例如 GPT、Claude、Gemini、DeepSeek、Qwen 和 Llama。本站分别维护工具库与模型库，避免混用产品信息和模型参数。</p>
        </section>
        <section>
          <h2>更新机制</h2>
          <p>工具价格、功能、版本以及模型生命周期等信息会按核查周期更新；收到可靠的官方变更或用户纠错后，会重新核对来源并更新相关页面。</p>
        </section>
        <p>
          详细测试维度、评分标准和商业合作说明请查看
          <Link href="/methodology" className="font-bold text-brand hover:text-brandBright">AI工具评测方法</Link>。
        </p>
      </div>
    </div>
  );
}
