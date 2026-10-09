import {
  citationTargets,
  TOOL_RATING_METHODOLOGY,
} from '../../lib/site-data.mjs';
import { pageMetadata } from '../../lib/seo.mjs';
import Link from 'next/link';

export const metadata = pageMetadata({
  title: 'AI工具评测方法',
  description: '了解 AI效率工具库如何整理和核查工具与模型信息，包括官方来源、功能与使用场景评估、字段级核查日期、更新周期及未知数据标记。说明编辑评价与公开基准的区别、商业合作披露和内容纠错方式，帮助读者判断信息的适用范围。',
  path: '/methodology'
});

const evaluationDimensions = [
  ['功能能力', '核对工具能否稳定完成其主要任务，并记录能力边界和版本差异。'],
  ['易用性', '评估注册、界面、中文支持、输入方式和完成常见任务的上手成本。'],
  ['免费额度', '核对是否提供免费入口、试用限制和登录要求；未公开信息明确标记为待核对。'],
  ['适合人群', '根据新手、学生、内容创作者、办公人群和开发者等真实需求判断适配度。'],
  ['实际工作场景', '通过写作、资料整理、搜索、设计、视频、办公和编程等任务观察实际表现。']
];

const METHODOLOGY_UPDATED_AT = '2026-10-09';

export default function MethodologyPage() {
  return (
    <div className="static-page static-page-container methodology-page">
      <h1 className="text-4xl font-black text-ink">AI工具评测方法</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
        本页公开说明本站如何整理、测试和更新 AI 工具与 AI 模型信息。最近更新时间：{METHODOLOGY_UPDATED_AT}。
      </p>

      <div className="prose-lite mt-6 rounded-lg border border-line bg-white p-6 shadow-soft">
        <section>
          <h2>官方来源优先</h2>
          <p>工具信息来源优先采用官网、官方帮助中心、价格页、更新日志和公开产品说明；模型信息优先采用官方模型文档、API 文档、价格页、发布公告、弃用公告与技术报告。第三方材料只用于发现核查线索，不替代官方参数来源。</p>
        </section>

        <section>
          <h2>AI 工具数据核查</h2>
          <p>工具条目会核对产品名称、官方入口、核心功能、适用场景、价格状态和使用限制。结构检查用于发现必填字段、站内路由或本地资源缺失；涉及功能、套餐和实际体验的结论仍由编辑依据官方页面和实际使用进行人工核查。</p>
        </section>

        <section>
          <h2>测试维度</h2>
          <ul>
            {evaluationDimensions.map(([title, description]) => (
              <li key={title}><strong>{title}：</strong>{description}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>更新频率</h2>
          <p>重点页面按周检查，并在工具价格、功能、版本、免费政策或使用入口发生明显变化时更新。页面日期代表最近一次内容核查时间，不代表工具官方发布日期。</p>
        </section>

        <section>
          <h2>自动连通检查与人工核查</h2>
          <p>自动连通检查用于发现官方来源无法访问、发生重定向、超过建议核查周期或数据结构不完整等问题，不会自动把网页内容写入正式数据。精确参数、价格和生命周期结论需要人工打开官方页面确认后再更新。</p>
        </section>

        <section>
          <h2>数据状态说明</h2>
          <ul>
            <li><strong>已核实：</strong>字段已有可追溯的官方来源和最近核查日期。</li>
            <li><strong>部分核实：</strong>模型或工具已有官方来源，但仍有部分易变化字段需要复核。</li>
            <li><strong>待复核：</strong>已发现可能变化或来源访问异常，尚未完成新的人工确认。</li>
            <li><strong>官方未公开：</strong>允许的官方来源没有公布该字段，本站不使用推测值补齐。</li>
            <li><strong>已弃用：</strong>官方已公布弃用、停用或替代安排，并在条目中保留来源说明。</li>
          </ul>
        </section>

        <section>
          <h2>易变化字段的核查周期</h2>
          <ul>
            <li><strong>模型列表、价格与生命周期：</strong>建议至少每 7 天核查一次。</li>
            <li><strong>上下文与最大输出：</strong>建议至少每 14 天核查一次。</li>
            <li><strong>知识截止日期与官方基准：</strong>建议至少每 30 天核查一次。</li>
          </ul>
          <p>周期是复核提醒，不代表数据会自动改写；官方发布重大变更时会提前核查。</p>
        </section>

        <section>
          <h2>评分标准</h2>
          <p>{TOOL_RATING_METHODOLOGY}</p>
          <p>评分和推荐指数用于本站场景化选型参考，不代表官方评分、绝对性能排名或所有用户在所有任务中的体验。</p>
        </section>

        <section>
          <h2>商业合作说明</h2>
          <p>商业合作、联盟链接或赞助不会改变评测结论。涉及商业关系时会在相关页面明确披露，外部推广链接按规范标记；本站不接受以隐藏限制、虚构数据或承诺固定排名为条件的合作。</p>
        </section>

        <section id="ai-models">
          <h2>AI 模型数据核查</h2>
          <p>模型条目与 AI 工具评测分开维护。上下文、最大输出、知识截止、价格、发布时间和生命周期等易变化字段分别记录来源与核查日期；产品已经发布但 API 信息尚未公布时，会明确区分网页可用性与 API 可用性。</p>
          <p>只有来源、测试版本、发布时间和核查日期可追溯时，才展示公开基准数据。没有可靠统一数据时，页面显示“当前暂无可核查的统一数据”，不会生成演示分数或进度条。</p>
          <p>无法确认的字段标记为“待复核”或“官方未公开”；开放权重不自动等同于完全开源。</p>
        </section>

        <section id="citation">
          <h2>引用本站数据</h2>
          <p>媒体、教程作者和研究者可以引用本站已公开页面。请链接到实际使用的数据页，并保留页面标注的核查日期；模型参数、价格和生命周期等易变化字段还应同时核对对应官方来源。</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {citationTargets.map((target) => (
              <article key={target.id} className="min-w-0 rounded-lg border border-line bg-slate-50 p-4">
                <h3 className="text-base font-black text-ink">
                  <Link href={target.path}>{target.label}</Link>
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted">复制下方 HTML，可在相关文章或资料页中保留清晰、可追溯的来源链接。</p>
                <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs leading-5 text-slate-100"><code>{target.html}</code></pre>
              </article>
            ))}
          </div>
          <p className="mt-4">本站不要求关键词锚文本、互换链接或隐藏链接；引用文字应自然说明目标页面内容。</p>
        </section>

        <section>
          <h2>数据纠错与更新</h2>
          <p>如发现官方链接失效、价格变化、版本状态变化或字段有误，请通过<Link href="/contact">联系与投稿页</Link>提供条目名称、官方来源和建议修改内容。编辑核对后会更新数据及核查日期。</p>
        </section>
      </div>
    </div>
  );
}
