export const MODEL_AUDIT_DATE = '2026-08-05';

export const OFFICIAL_SOURCE_HOSTS = Object.freeze([
  'developers.openai.com', 'platform.openai.com', 'openai.com',
  'anthropic.com', 'docs.anthropic.com', 'platform.claude.com',
  'ai.google.dev', 'cloud.google.com',
  'api-docs.deepseek.com', 'deepseek.com',
  'help.aliyun.com', 'qwenlm.github.io', 'github.com',
  'ai.meta.com',
  'docs.x.ai', 'x.ai',
  'docs.mistral.ai', 'mistral.ai',
  'moonshot.cn', 'platform.moonshot.cn',
  'open.bigmodel.cn', 'docs.bigmodel.cn'
]);

export function isAllowedOfficialSource(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'github.com' || hostname.endsWith('.github.com')) {
      if (hostname !== 'github.com') return false;
      const owner = parsed.pathname.split('/').filter(Boolean)[0]?.toLowerCase();
      return ['qwenlm', 'meta-llama', 'moonshotai', 'thudm'].includes(owner);
    }
    return OFFICIAL_SOURCE_HOSTS.some((allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

const source = ({
  id, vendorSlug, title, url, kind, publishedAt = null, updatedAt = null,
  crossChecked = true, note = null, pageTitle = title, finalUrl = url,
  verificationMethod = crossChecked ? 'cross-checked' : 'manual',
  verificationStatus = 'verified', verifiedAt = MODEL_AUDIT_DATE,
  reviewNote = crossChecked
    ? '人工复核并与同厂商其他官方页面交叉核对；确认来源与登记用途一致。'
    : '人工打开官方页面复核；确认来源与登记用途一致。'
}) => ({
  id, vendorSlug, title, url, kind, publishedAt, updatedAt,
  accessedAt: verifiedAt, crossChecked, note,
  verificationMethod, verificationStatus, verifiedAt, pageTitle, finalUrl, reviewNote
});

export const modelSources = [
  source({ id: 'openai-model-catalog', vendorSlug: 'openai', title: 'Models | OpenAI API', url: 'https://developers.openai.com/api/docs/models', kind: 'catalog' }),
  source({ id: 'openai-gpt-6-astra', vendorSlug: 'openai', title: 'GPT-6 Astra Model', url: 'https://developers.openai.com/api/docs/models/gpt-6-astra', kind: 'model-card', updatedAt: '2026-09-03', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型页与模型目录中的 ID、上下文、输出上限和标准价格。' }),
  source({ id: 'openai-gpt-6-sol', vendorSlug: 'openai', title: 'GPT-6 Sol Model', url: 'https://developers.openai.com/api/docs/models/gpt-6-sol', kind: 'model-card', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型页、模型目录和发布记录中的 API ID 与参数。' }),
  source({ id: 'openai-gpt-6-1-sol', vendorSlug: 'openai', title: 'GPT-6.1 Sol Model | OpenAI API', url: 'https://developers.openai.com/api/docs/models/gpt-6.1-sol', kind: 'model-card', updatedAt: '2026-10-09', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'GPT-6.1 Sol Model | OpenAI API', finalUrl: 'https://developers.openai.com/api/docs/models/gpt-6.1-sol', reviewNote: '人工核对当前官方模型页中的名称、model ID、上下文、最大输出、知识截止、标准价格和缓存价格。' }),
  source({ id: 'openai-pricing-gpt-6-1-sol', vendorSlug: 'openai', title: 'GPT-6.1 Sol Model Pricing | OpenAI API', url: 'https://developers.openai.com/api/docs/models/gpt-6.1-sol', kind: 'pricing', updatedAt: '2026-10-09', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'GPT-6.1 Sol Model | OpenAI API', finalUrl: 'https://developers.openai.com/api/docs/models/gpt-6.1-sol', reviewNote: '人工核对官方模型页列出的 Standard 输入/输出与 cached input 价格；未沿用 GPT-6 Sol 的旧价格字段。' }),
  source({ id: 'openai-gpt-6-luna', vendorSlug: 'openai', title: 'GPT-6 Luna Model', url: 'https://developers.openai.com/api/docs/models/gpt-6-luna', kind: 'model-card', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型页、模型目录和发布记录中的 API ID 与参数。' }),
  source({ id: 'openai-pricing-current', vendorSlug: 'openai', title: 'Pricing | OpenAI API', url: 'https://developers.openai.com/api/docs/pricing', kind: 'pricing', verifiedAt: '2026-09-23', reviewNote: '交叉核对官方定价表中 GPT-6 Astra、Sol、Luna 的 Standard、Batch、Flex、Fast mode 短/长上下文输入、缓存输入、缓存写入和输出单价。' }),
  source({ id: 'openai-changelog', vendorSlug: 'openai', title: 'Changelog | OpenAI API', url: 'https://developers.openai.com/api/docs/changelog', kind: 'release', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对 GPT-6 发布记录与官方模型页。' }),
  source({ id: 'openai-gpt-5-6-sol', vendorSlug: 'openai', title: 'GPT-5.6 Sol Model', url: 'https://developers.openai.com/api/docs/models/gpt-5.6-sol', kind: 'model-card' }),
  source({ id: 'openai-gpt-5-6-compare', vendorSlug: 'openai', title: 'Compare models', url: 'https://developers.openai.com/api/docs/models/compare', kind: 'model-card' }),
  source({ id: 'openai-gpt-5-3-codex', vendorSlug: 'openai', title: 'GPT-5.3-Codex Model', url: 'https://developers.openai.com/api/docs/models/gpt-5.3-codex', kind: 'model-card' }),
  source({ id: 'openai-gpt-oss-120b', vendorSlug: 'openai', title: 'gpt-oss-120b Model', url: 'https://developers.openai.com/api/docs/models/gpt-oss-120b', kind: 'model-card' }),
  source({ id: 'openai-gpt-oss-20b', vendorSlug: 'openai', title: 'gpt-oss-20b Model', url: 'https://developers.openai.com/api/docs/models/gpt-oss-20b', kind: 'model-card' }),
  source({ id: 'openai-deprecations', vendorSlug: 'openai', title: 'Deprecations', url: 'https://developers.openai.com/api/docs/deprecations', kind: 'deprecation', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '2026-10-09打开官方弃用表正文：GPT-5.3-Codex于2026-10-01弃用，计划2027-04-01关闭；公告推荐官方ID为gpt-6-sol，不将本站当前Sol详情的gpt-6.1-sol伪记为该ID的别名。' }),

  source({ id: 'anthropic-model-overview', vendorSlug: 'anthropic', title: 'Models overview', url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview', kind: 'catalog' }),
  source({ id: 'anthropic-models-overview-current', vendorSlug: 'anthropic', title: 'Models overview - Claude Platform Docs', url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview', kind: 'catalog', verifiedAt: '2026-10-09', crossChecked: true, pageTitle: 'Models overview - Claude Platform Docs', finalUrl: 'https://platform.claude.com/docs/en/models/overview', reviewNote: '2026-10-09 交叉核对官方当前模型概览与模型生命周期页面；确认 Fable 5.1、Opus 5.5、Sonnet 5.5、Haiku 5.5 的上下文、最大输出、知识截止与思考模式。此页面未列出 Mythos 的这些参数，未向 Mythos 外推。' }),
  source({ id: 'anthropic-deprecations', vendorSlug: 'anthropic', title: 'Model deprecations', url: 'https://docs.anthropic.com/en/docs/about-claude/model-deprecations', kind: 'deprecation', verifiedAt: '2026-10-09', finalUrl: 'https://platform.claude.com/docs/en/about-claude/model-deprecations', pageTitle: 'Model deprecations - Claude Platform Docs', reviewNote: '2026-10-09 复核官方状态表：claude-fable-5-1、claude-mythos-5-1、claude-opus-5-5、claude-sonnet-5-5 和 claude-haiku-5-5 均为 Active；对应模型名称和 API IDs 与官方目录交叉核对。' }),
  source({ id: 'anthropic-prompting-current', vendorSlug: 'anthropic', title: 'Prompting best practices for current Claude models', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables', kind: 'catalog', verifiedAt: '2026-09-23', reviewNote: '人工交叉核对官方文档当前 Claude 模型列表与模型专属指南。' }),
  source({ id: 'anthropic-sonnet-5', vendorSlug: 'anthropic', title: "What's new in Claude Sonnet 5", url: 'https://docs.anthropic.com/en/docs/about-claude/models/whats-new-sonnet-5', kind: 'model-card' }),
  source({ id: 'anthropic-sonnet-5-overview', vendorSlug: 'anthropic', title: 'Claude Sonnet 5 - Claude Platform Docs', url: 'https://platform.claude.com/docs/en/models/sonnet-5/overview', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '当次正文明确Active (legacy)，仍可用；官方建议迁移Sonnet 5.5。Not sooner than June 30, 2027不是确定关闭日期。' }),
  source({ id: 'anthropic-haiku-4-5-overview', vendorSlug: 'anthropic', title: 'Claude Haiku 4.5 - Claude Platform Docs', url: 'https://platform.claude.com/docs/en/models/haiku-4-5/overview', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '当次正文明确Active (legacy)，仍可用；官方建议迁移Haiku 5.5。保留快照ID与alias的区别，不把最早承诺退役日当确定关闭日期。' }),
  source({ id: 'anthropic-mythos-5-1', vendorSlug: 'anthropic', title: 'Claude Mythos 5.1 - Claude Platform Docs', url: 'https://platform.claude.com/docs/en/models/mythos-5-1/overview', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '当次专属模型页明确Active (verification required)，仅经Anthropic验证的组织可申请访问。参数和价格由Task4逐字段核实，不能仅凭Active状态外推。' }),
  source({ id: 'anthropic-sonnet-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Sonnet 5', url: 'https://www.anthropic.com/news/claude-sonnet-5', kind: 'release', publishedAt: '2026-06-30' }),
  source({ id: 'anthropic-opus-4-8-release', vendorSlug: 'anthropic', title: 'Introducing Claude Opus 4.8', url: 'https://www.anthropic.com/news/claude-opus-4-8', kind: 'release', publishedAt: '2026-05-28' }),
  source({ id: 'anthropic-haiku-4-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Haiku 4.5', url: 'https://www.anthropic.com/news/claude-haiku-4-5', kind: 'release', publishedAt: '2025-10-15' }),
  source({ id: 'anthropic-model-ids', vendorSlug: 'anthropic', title: 'Model IDs and versioning', url: 'https://docs.anthropic.com/en/docs/about-claude/models/model-ids-and-versions', kind: 'model-card' }),
  source({ id: 'anthropic-pricing', vendorSlug: 'anthropic', title: 'Pricing', url: 'https://docs.anthropic.com/en/docs/about-claude/pricing', kind: 'pricing' }),
  source({ id: 'anthropic-opus-5-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Opus 5.5', url: 'https://www.anthropic.com/claude-opus-5-5', kind: 'release', publishedAt: '2026-09-22', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Claude Opus 5.5 | Anthropic', finalUrl: 'https://www.anthropic.com/claude-opus-5-5', reviewNote: '人工核对官方发布页确认 Opus 5.5 名称、发布日期和公开标准价格；API ID 由其页面链接的官方 Platform 文档交叉验证。' }),
  source({ id: 'anthropic-sonnet-5-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Sonnet 5.5', url: 'https://www.anthropic.com/claude-sonnet-5-5', kind: 'release', publishedAt: '2026-09-28', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Claude Sonnet 5.5 | Anthropic', finalUrl: 'https://www.anthropic.com/claude-sonnet-5-5', reviewNote: '人工核对官方发布页确认 Sonnet 5.5 名称、发布日期、API ID、标准输入/输出价格；缓存读取价格由单独官方更新页确认。' }),
  source({ id: 'anthropic-sonnet-5-5-pricing-update', vendorSlug: 'anthropic', title: 'Claude Haiku 5.5 and Sonnet 5.5 pricing update', url: 'https://www.anthropic.com/claude-haiku-5-5', kind: 'pricing', updatedAt: '2026-10-07', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Claude Haiku 5.5 | Anthropic', finalUrl: 'https://www.anthropic.com/claude-haiku-5-5', reviewNote: '人工核对 Anthropic 10 月 7 日官方更新中的 Haiku 5.5 分档价格与 Sonnet 5.5 缓存读取降价。' }),
  source({ id: 'anthropic-haiku-5-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Haiku 5.5', url: 'https://www.anthropic.com/claude-haiku-5-5', kind: 'release', publishedAt: '2026-10-07', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Claude Haiku 5.5 | Anthropic', finalUrl: 'https://www.anthropic.com/claude-haiku-5-5', reviewNote: '人工核对官方发布页确认 Haiku 5.5 名称、发布日期、API ID 与按 100K token 阈值区分的价格。' }),

  source({ id: 'google-models', vendorSlug: 'google', title: 'Models | Gemini API', url: 'https://ai.google.dev/gemini-api/docs/models', kind: 'catalog', updatedAt: '2026-07-20' }),
  source({ id: 'google-gemini-3-8-flash', vendorSlug: 'google', title: 'Gemini 3.8 Flash', url: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash', kind: 'model-card', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对官方 GA 模型卡、最新模型指南和价格页。' }),
  source({ id: 'google-gemini-3-8-latest', vendorSlug: 'google', title: "What's new in Gemini 3.8 Flash", url: 'https://ai.google.dev/gemini-api/docs/latest-model', kind: 'release', updatedAt: '2026-09-18', verifiedAt: '2026-09-23', reviewNote: '人工核对 GA 状态、1M 上下文、64K 输出及促销期与常规价格。' }),
  source({ id: 'google-gemini-3-1-flash-lite', vendorSlug: 'google', title: 'Gemini 3.1 Flash-Lite', url: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite', kind: 'model-card', updatedAt: '2026-05-07', verifiedAt: '2026-09-23', reviewNote: '人工核对稳定版模型卡及官方模型目录。' }),
  source({ id: 'google-latest-models', vendorSlug: 'google', title: 'Latest Gemini models', url: 'https://ai.google.dev/gemini-api/docs/latest-model', kind: 'catalog', updatedAt: '2026-07-21' }),
  source({ id: 'google-gemini-3', vendorSlug: 'google', title: 'Gemini 3 Developer Guide', url: 'https://ai.google.dev/gemini-api/docs/gemini-3', kind: 'model-card' }),
  source({ id: 'google-gemini-3-6-flash', vendorSlug: 'google', title: 'Gemini 3.6 Flash', url: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash', kind: 'model-card', updatedAt: '2026-07-21' }),
  source({ id: 'google-gemini-3-5-flash-lite', vendorSlug: 'google', title: 'Gemini 3.5 Flash-Lite', url: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite', kind: 'model-card', updatedAt: '2026-07-21' }),
  source({ id: 'google-changelog', vendorSlug: 'google', title: 'Gemini API release notes', url: 'https://ai.google.dev/gemini-api/docs/changelog', kind: 'release', updatedAt: '2026-07-16' }),
  source({ id: 'google-pricing', vendorSlug: 'google', title: 'Gemini Developer API pricing', url: 'https://ai.google.dev/gemini-api/docs/pricing', kind: 'pricing', updatedAt: '2026-07-09' }),
  source({ id: 'google-deprecations', vendorSlug: 'google', title: 'Gemini deprecations', url: 'https://ai.google.dev/gemini-api/docs/deprecations', kind: 'deprecation' }),

  source({ id: 'deepseek-v4-release', vendorSlug: 'deepseek', title: 'DeepSeek V4 Preview Release', url: 'https://api-docs.deepseek.com/news/news260424/', kind: 'release', publishedAt: '2026-04-24' }),
  source({ id: 'deepseek-v4-1-flash-release', vendorSlug: 'deepseek', title: 'DeepSeek-V4.1-Flash Release', url: 'https://api-docs.deepseek.com/news/news260910/', kind: 'release', publishedAt: '2026-09-10', verifiedAt: '2026-09-23', reviewNote: '人工核对官方发布记录与价格页，确认最新 API ID、旧型号退役和路由替代关系。' }),
  source({ id: 'deepseek-v4-pricing', vendorSlug: 'deepseek', title: 'Models & Pricing', url: 'https://api-docs.deepseek.com/quick_start/pricing', finalUrl: 'https://api-docs.deepseek.com/quick_start/pricing/', kind: 'pricing' }),
  source({ id: 'deepseek-changelog', vendorSlug: 'deepseek', title: 'Change Log', url: 'https://api-docs.deepseek.com/updates', finalUrl: 'https://api-docs.deepseek.com/updates/', kind: 'deprecation', verifiedAt: '2026-10-09', reviewNote: '当次更新日志明确V4 Pro于2026-08-13 GA，并在2026-09-14后继续提供API；与当前Lists Models及价格目录交叉核对，撤销旧Pro归档理由。日志章节日期不作为网页updatedAt。' }),
  source({ id: 'deepseek-model-list', vendorSlug: 'deepseek', title: 'Lists Models | DeepSeek API Docs', url: 'https://api-docs.deepseek.com/api/list-models/', kind: 'catalog', verifiedAt: '2026-10-09', reviewNote: '人工读取官方Lists Models文档并与当前价格/更新日志交叉核对。示例列出V4 Pro与V4.1 Flash；这是官方文档示例，不是本次执行账号API请求的返回值。' }),

  source({ id: 'alibaba-models', vendorSlug: 'alibaba-cloud', title: '选择模型', url: 'https://help.aliyun.com/zh/model-studio/models', kind: 'catalog' }),
  source({ id: 'alibaba-qwen-text-list', vendorSlug: 'alibaba-cloud', title: '文本生成模型列表', url: 'https://help.aliyun.com/zh/model-studio/model-list-text-generation/', kind: 'catalog', verifiedAt: '2026-09-23', reviewNote: '人工核对官方百炼在用模型列表及当前版本 ID。' }),
  source({ id: 'alibaba-qwen-3-8-max', vendorSlug: 'alibaba-cloud', title: 'qwen3.8-max Model Info', url: 'https://help.aliyun.com/en/model-studio/qwen3-8-max', kind: 'model-card', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型卡的 ID、快照、参数、模态和能力。' }),
  source({ id: 'alibaba-qwen-3-8-flash', vendorSlug: 'alibaba-cloud', title: 'qwen3.8-flash 模型信息', url: 'https://help.aliyun.com/zh/model-studio/qwen3-8-flash', kind: 'model-card', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型卡的 ID、模态、上下文、最大输出和地域价格。' }),
  source({ id: 'alibaba-qwen-text-guide', vendorSlug: 'alibaba-cloud', title: 'Text generation model selection guide', url: 'https://help.aliyun.com/zh/model-studio/text-generation-model', kind: 'catalog', verifiedAt: '2026-09-23', reviewNote: '人工交叉核对官方推荐清单、上下文信息和旧模型说明。' }),
  source({ id: 'alibaba-rate-limits', vendorSlug: 'alibaba-cloud', title: 'Rate limiting', url: 'https://help.aliyun.com/en/model-studio/rate-limit', kind: 'model-card' }),
  source({ id: 'alibaba-pricing', vendorSlug: 'alibaba-cloud', title: '模型调用计费', url: 'https://help.aliyun.com/zh/model-studio/model-pricing', kind: 'pricing', crossChecked: false }),
  source({ id: 'alibaba-vision', vendorSlug: 'alibaba-cloud', title: '视觉理解模型', url: 'https://help.aliyun.com/zh/model-studio/vision-model/', kind: 'model-card' }),
  source({ id: 'alibaba-overview', vendorSlug: 'alibaba-cloud', title: 'What is Model Studio', url: 'https://help.aliyun.com/en/model-studio/what-is-model-studio', kind: 'catalog', updatedAt: '2026-07-10' }),

  source({ id: 'meta-llama-4-release', vendorSlug: 'meta', title: 'The Llama 4 herd', url: 'https://ai.meta.com/blog/llama-4-multimodal-intelligence/', kind: 'release', publishedAt: '2025-04-05' }),
  source({ id: 'meta-muse-spark', vendorSlug: 'meta', title: 'Introducing Muse Spark', url: 'https://ai.meta.com/blog/introducing-muse-spark-msl/', kind: 'release', publishedAt: '2026-04-08', verifiedAt: '2026-09-23', reviewNote: '保留 Muse Spark 初次发布记录；当前版本、API 预览和发布日以 Muse Spark 1.3 官方页面及事件索引为准。' }),
  source({ id: 'meta-muse-spark-1-3', vendorSlug: 'meta', title: 'Products & Solutions for AI Developers | Meta', url: 'https://ai.meta.com/llama/', kind: 'model-card', verifiedAt: '2026-10-09', pageTitle: 'Products & Solutions for AI Developers | Meta', finalUrl: 'https://ai.meta.com/llama/', crossChecked: true, reviewNote: '2026-10-09 交叉核对 Meta 官方模型产品页与开发者入口：当前标示 Muse Spark 1.3，支持长程 agentic/coding 工作流与视频、图像、文档原生感知，Muse Spark on Meta Model API 为 public preview；本页未提供可确认的 token 上下文、精确 API ID 或价格。' }),
  source({ id: 'meta-muse-spark-1-3-release', vendorSlug: 'meta', title: 'Introducing Muse Spark 1.3', url: 'https://ai.meta.com/events/', kind: 'release', publishedAt: '2026-09-02', verifiedAt: '2026-10-09', pageTitle: 'AI at Meta: Meta AI Products, Models and Research', finalUrl: 'https://ai.meta.com/events/', reviewNote: '2026-10-09 交叉核对 Meta 官方事件索引与 Muse Spark 产品页；官方索引列出 Muse Spark 1.3 于 2026-09-02 发布。' }),
  source({ id: 'meta-muse-spark-1-1', vendorSlug: 'meta', title: 'Introducing Muse Spark 1.1', url: 'https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/', kind: 'model-card', updatedAt: '2026-07-09', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Muse Spark 1.1', finalUrl: 'https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/', reviewNote: '人工复核历史发布页：确认 Muse Spark 1.1 于 2026-07-09 发布、支持 API 预览；其后已由 Muse Spark 1.3 更新，本条仅作为历史版本来源，不用于标记当前最新版本。' }),
  source({ id: 'meta-muse-spark-1-1-release', vendorSlug: 'meta', title: 'Introducing Muse Spark 1.1', url: 'https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/', kind: 'release', publishedAt: '2026-07-09', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Introducing Muse Spark 1.1', finalUrl: 'https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/', reviewNote: '人工核对 Meta 官方发布公告，确认发布日为 2026-07-09。' }),
  source({ id: 'meta-llama-models', vendorSlug: 'meta', title: 'Llama 4 model card', url: 'https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: true, reviewNote: '当次读取模型卡并与README、官方发布页交叉核对：总参数109B/400B、激活17B、专家16/128、上下文10M/1M、模态、2024-08知识截止、2025-04-05发布及社区许可证。下载ID不是托管API ID。' }),
  source({ id: 'meta-llama-readme', vendorSlug: 'meta', title: 'Llama Models README', url: 'https://github.com/meta-llama/llama-models/blob/main/README.md', kind: 'deployment', verifiedAt: '2026-10-09', crossChecked: true, reviewNote: '当次读取权重下载与推理说明：Scout INT4单卡80GB、FP8双卡80GB、BF16至少4GPU；不是所有型号的通用最低要求。' }),
  source({ id: 'meta-llama-sku-types', vendorSlug: 'meta', title: 'Llama model SKU types', url: 'https://github.com/meta-llama/llama-models/blob/main/models/sku_types.py', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: true, reviewNote: '当次读取官方CoreModelId枚举，与下载说明交叉核对Scout/Maverick Instruct完整下载标识；不作托管API ID。' }),

  source({ id: 'xai-grok-4-5', vendorSlug: 'xai', title: 'Grok 4.5', url: 'https://docs.x.ai/developers/models/grok-4.5', kind: 'model-card', updatedAt: '2026-07-16' }),
  source({ id: 'xai-models', vendorSlug: 'xai', title: 'Grok Models & Pricing', url: 'https://docs.x.ai/developers/models', kind: 'catalog', updatedAt: '2026-09-21', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型目录中的 Grok 4.7 名称、ID、上下文与价格。' }),
  source({ id: 'xai-release-notes', vendorSlug: 'xai', title: 'Release Notes', url: 'https://docs.x.ai/developers/release-notes', kind: 'release', updatedAt: '2026-09-21', verifiedAt: '2026-09-23', reviewNote: '人工核对官方发布记录中 Grok 4.7 的发布日期和能力摘要。' }),
  source({ id: 'xai-pricing', vendorSlug: 'xai', title: 'Pricing', url: 'https://docs.x.ai/developers/pricing', kind: 'pricing', updatedAt: '2026-07-08' }),
  source({ id: 'xai-grok-build', vendorSlug: 'xai', title: 'Grok Build 0.1', url: 'https://docs.x.ai/developers/models/grok-build-0.1', kind: 'model-card' }),

  source({ id: 'mistral-model-overview', vendorSlug: 'mistral-ai', title: 'Models Overview', url: 'https://docs.mistral.ai/models/overview', kind: 'catalog' }),
  source({ id: 'mistral-selection-guide', vendorSlug: 'mistral-ai', title: 'Model Selection Guide', url: 'https://docs.mistral.ai/models/model-selection-guide', kind: 'model-card' }),
  source({ id: 'mistral-medium-3-5', vendorSlug: 'mistral-ai', title: 'Mistral Medium 3.5', url: 'https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04', kind: 'model-card', publishedAt: '2026-04-28' }),
  source({ id: 'mistral-large-4', vendorSlug: 'mistral-ai', title: 'Mistral Large 4 - Mistral AI | Mistral Docs', url: 'https://docs.mistral.ai/models/mistral-large', kind: 'model-card', publishedAt: '2026-10-06', updatedAt: '2026-10-06', verifiedAt: '2026-10-09', crossChecked: false, pageTitle: 'Mistral Large 4 - Mistral AI | Mistral Docs', finalUrl: 'https://docs.mistral.ai/models/mistral-large', reviewNote: '人工核对 Mistral 官方模型页确认 Large 4 当前为 Public Preview、model ID、1M 上下文、总参数 1.05T 和激活参数 52B。标准价不入库，因页面同时显示原价与限时促销价。' }),
  source({ id: 'mistral-codestral-25-08', vendorSlug: 'mistral-ai', title: 'Codestral | Mistral Docs', url: 'https://docs.mistral.ai/models/codestral-25-08', kind: 'model-card', publishedAt: '2025-07-30', verifiedAt: '2026-09-23', pageTitle: 'Codestral - Mistral AI | Mistral Docs', finalUrl: 'https://docs.mistral.ai/models/codestral-25-08', reviewNote: '人工核对官方 Codestral v25.08 模型页，确认模型 ID codestral-2508、128K 上下文及当前 API 条目。' }),
  source({ id: 'mistral-known-limitations', vendorSlug: 'mistral-ai', title: 'Known limitations', url: 'https://docs.mistral.ai/resources/known-limitations', kind: 'model-card' }),
  source({ id: 'mistral-pricing', vendorSlug: 'mistral-ai', title: 'Mistral pricing', url: 'https://mistral.ai/pricing', kind: 'pricing', crossChecked: false }),

  source({ id: 'moonshot-kimi-k3', vendorSlug: 'moonshot-ai', title: 'Kimi K3 | Moonshot AI', url: 'https://www.moonshot.cn/', kind: 'release', publishedAt: '2026-07-16', crossChecked: false, note: '官方站确认 Kimi K3 发布、产品可用、2.8 万亿参数、原生多模态与 1M token 上下文；API model ID 和 API 价格未从本轮允许的开发者来源写入。' }),
  source({ id: 'moonshot-kimi-k3-current', vendorSlug: 'moonshot-ai', title: 'Kimi Agent overview | Moonshot AI', url: 'https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md', kind: 'catalog', verifiedAt: '2026-09-23', pageTitle: 'kimi-help-center/en-US/agent/overview.md at master · MoonshotAI', finalUrl: 'https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md', crossChecked: true, reviewNote: '交叉核对 Moonshot AI 官方帮助中心仓库与官网产品入口；确认 Kimi K3 当前仍驱动 Kimi App、Web、Work、Code 等产品。未据此推断 API model ID、价格或参数。' }),
  source({ id: 'moonshot-kimi-k3-repository', vendorSlug: 'moonshot-ai', title: 'MoonshotAI/Kimi-K3: Open Frontier Intelligence', url: 'https://github.com/MoonshotAI/Kimi-K3', kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '当次读取官方仓库README：API ID kimi-k3、API接入、1048576上下文、2.8T/104B参数、开放权重与Kimi K3 License、始终开启思考及low/high/max。保留原文模态表text/image与正文video的区别；价格、最大输出及知识截止未从该正文确认。未访问允许清单外的开发者域名。' }),
  source({ id: 'moonshot-kimi-k2-5', vendorSlug: 'moonshot-ai', title: 'MoonshotAI/Kimi-K2.5', url: 'https://github.com/MoonshotAI/Kimi-K2.5', kind: 'model-card' }),
  source({ id: 'moonshot-kimi-k2-5-deploy', vendorSlug: 'moonshot-ai', title: 'Kimi K2.5 deployment guide', url: 'https://github.com/MoonshotAI/Kimi-K2.5/blob/master/docs/deploy_guidance.md', kind: 'deployment' }),
  source({ id: 'moonshot-kimi-k2', vendorSlug: 'moonshot-ai', title: 'MoonshotAI/Kimi-K2', url: 'https://github.com/MoonshotAI/Kimi-K2', kind: 'model-card' }),
  source({ id: 'moonshot-kimi-k2-license', vendorSlug: 'moonshot-ai', title: 'Kimi K2 License', url: 'https://github.com/MoonshotAI/Kimi-K2/blob/main/LICENSE', kind: 'license' }),

  source({ id: 'zhipu-model-overview', vendorSlug: 'zhipu-ai', title: '模型概览', url: 'https://docs.bigmodel.cn/cn/guide/start/model-overview', kind: 'catalog' }),
  source({ id: 'zhipu-glm-5-3', vendorSlug: 'zhipu-ai', title: 'GLM-5.3', url: 'https://docs.bigmodel.cn/cn/guide/models/text/glm-5.3', kind: 'model-card', verifiedAt: '2026-09-23', reviewNote: '人工打开智谱官方模型页，核对模型 ID、1M 上下文、128K 输出、文本模态和思考级别。' }),
  source({ id: 'zhipu-glm-5-3-flash', vendorSlug: 'zhipu-ai', title: 'GLM-5.3-Flash/FlashX', url: 'https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash', kind: 'model-card', verifiedAt: '2026-09-23', reviewNote: '人工打开智谱官方多模态模型页，核对模型 ID、模态和 token 限制。' }),
  source({ id: 'zhipu-glm-5-2', vendorSlug: 'zhipu-ai', title: 'GLM-5.2', url: 'https://docs.bigmodel.cn/cn/guide/models/text/glm-5.2', kind: 'model-card' }),
  source({ id: 'zhipu-glm-5v-turbo', vendorSlug: 'zhipu-ai', title: 'GLM-5V-Turbo', url: 'https://open.bigmodel.cn/', kind: 'model-card' }),
  source({ id: 'zhipu-glm-5-turbo', vendorSlug: 'zhipu-ai', title: 'GLM-5-Turbo', url: 'https://docs.bigmodel.cn/cn/guide/models/text/glm-5-turbo', kind: 'model-card' }),
  source({ id: 'zhipu-thinking', vendorSlug: 'zhipu-ai', title: '深度思考', url: 'https://docs.bigmodel.cn/cn/guide/capabilities/thinking', kind: 'capability' }),
  source({ id: 'zhipu-migration', vendorSlug: 'zhipu-ai', title: '迁移至 GLM-5.2', url: 'https://docs.bigmodel.cn/cn/guide/start/migrate-to-glm-new', kind: 'migration' })
];

const refreshedOfficialSourceReviews = {
  'openai-gpt-5-3-codex': ['GPT-5.3-Codex Model | OpenAI API', 'https://developers.openai.com/api/docs/models/gpt-5.3-codex', '人工核对官方模型页，确认 gpt-5.3-codex 仍列为可用模型；参数字段沿用各自来源日期。', 'manual'],
  'openai-gpt-oss-120b': ['gpt-oss-120b Model | OpenAI API', 'https://developers.openai.com/api/docs/models/gpt-oss-120b', '人工核对官方模型页，确认 gpt-oss-120b 仍可用且官方页面持续提供模型说明。', 'manual'],
  'openai-gpt-oss-20b': ['gpt-oss-20b Model | OpenAI API', 'https://developers.openai.com/api/docs/models/gpt-oss-20b', '人工核对官方模型页，确认 gpt-oss-20b 仍可用且官方页面持续提供模型说明。', 'manual'],
  'openai-model-catalog': ['Models | OpenAI API', 'https://developers.openai.com/api/docs/models', '交叉核对官方模型目录与各模型卡，确认上述 GPT/Codex 条目仍存在；本次不把目录核查误记为所有参数的重新验证。', 'cross-checked'],
  'anthropic-deprecations': ['Model deprecations - Claude Platform Docs', 'https://platform.claude.com/docs/en/about-claude/model-deprecations', '2026-10-09 复核官方状态表：claude-fable-5-1、claude-mythos-5-1、claude-opus-5-5、claude-sonnet-5-5 和 claude-haiku-5-5 均为 Active；相应模型名与 API IDs 已与官方导航和模型页交叉核对。', 'cross-checked'],
  'anthropic-prompting-current': ['Prompting best practices - Claude Platform Docs', 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables', '交叉核对官方当前 Claude 模型指南，确认 Sonnet 5、Haiku 4.5 等仍在当前指南覆盖范围；未借此刷新未重新核对的价格或参数。', 'cross-checked'],
  'anthropic-model-overview': ['Models overview - Claude Platform Docs', 'https://docs.anthropic.com/en/docs/about-claude/models/overview', '人工核对官方 Claude 模型概览与状态表，确认 Haiku 4.5 当前仍列为 Active。', 'cross-checked'],
  'google-models': ['Models | Gemini API', 'https://ai.google.dev/gemini-api/docs/models', '人工核对官方 Gemini 模型目录，确认 Gemini 3.1 Pro Preview 与 Flash-Lite 当前条目状态。', 'manual'],
  'google-gemini-3': ['Gemini 3 Developer Guide | Google AI for Developers', 'https://ai.google.dev/gemini-api/docs/gemini-3', '交叉核对官方 Gemini 3 指南与模型目录，保留模型字段原有的逐字段核查日期。', 'cross-checked'],
  'google-changelog': ['Release notes | Gemini API', 'https://ai.google.dev/gemini-api/docs/changelog', '人工核对官方变更日志中的 Gemini 3.1 Pro Preview 状态与发布日期记录。', 'manual'],
  'google-gemini-3-5-flash-lite': ['Gemini 3.5 Flash-Lite | Gemini API', 'https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite', '人工核对官方 Flash-Lite 模型卡，确认稳定模型代码和可用状态；未因页面访问刷新价格字段。', 'manual'],
  'alibaba-qwen-text-guide': ['文本生成模型选择 | 阿里云百炼', 'https://help.aliyun.com/zh/model-studio/text-generation-model', '交叉核对官方模型选择指南与文本模型列表，确认 Qwen3.7 Plus 仍为推荐/可用模型，Qwen3.8 Max/Flash 为更新型号。', 'cross-checked'],
  'alibaba-qwen-text-list': ['文本生成模型列表 | 阿里云百炼', 'https://help.aliyun.com/zh/model-studio/model-list-text-generation/', '人工核对官方当前文本模型目录，确认 Qwen3.7 Plus 的 model ID 仍在支持列表中。', 'manual'],
  'meta-llama-models': ['Llama 4 model card | meta-llama/llama-models', 'https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md', '人工核对 Meta 官方 Llama 4 模型卡与下载页，确认 Scout、Maverick 仍由 Meta 提供；保留其静态权重模型属性。', 'cross-checked'],
  'meta-llama-4-release': ['The Llama 4 herd | Meta AI', 'https://ai.meta.com/blog/llama-4-multimodal-intelligence/', '交叉核对官方发布页与现行模型卡；发布时间为历史发布信息，不因本次复核改写。', 'cross-checked'],
  'xai-grok-build': ['Grok Build 0.1 | xAI Docs', 'https://docs.x.ai/developers/models/grok-build-0.1', '人工核对官方模型卡，确认 grok-build-0.1 与 grok-code-fast-1 alias 仍有效及当前 API 特征。', 'manual'],
  'xai-pricing': ['API Pricing | xAI Docs', 'https://docs.x.ai/developers/pricing', '交叉核对官方模型页与定价页，确认 Grok Build 0.1 仍列出标准、缓存及长上下文费率；没有修改模型定价字段。', 'cross-checked'],
  'mistral-model-overview': ['Models Overview | Mistral Docs', 'https://docs.mistral.ai/models/', '人工核对 Mistral 官方当前模型目录，确认 Medium 3.5、Small 4、Large 3 与 Ministral 3 系列仍在目录。', 'manual'],
  'mistral-medium-3-5': ['Mistral Medium 3.5 | Mistral Docs', 'https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04', '人工核对官方模型卡，确认 Mistral Medium 3.5 当前条目、版本、上下文与公开价格；页面字段仍保留原始核查记录。', 'manual'],
  'mistral-pricing': ['Mistral pricing', 'https://mistral.ai/pricing', '人工核对官方价格入口；本轮只确认来源仍为官方价格页，不重写未逐项复算的分层价格。', 'manual'],
  'mistral-codestral-25-08': ['Codestral - Mistral AI | Mistral Docs', 'https://docs.mistral.ai/models/codestral-25-08', '人工核对官方模型卡，确认 Codestral v25.08 与 API ID codestral-2508 仍有效。', 'manual'],
  'moonshot-kimi-k3-current': ['kimi-help-center/en-US/agent/overview.md at master · MoonshotAI', 'https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md', '交叉核对 Moonshot 官方帮助中心与产品入口，确认 Kimi K3 仍为当前产品模型；API ID 和价格仍按未公开处理。', 'cross-checked']
};

for (const [sourceId, [pageTitle, finalUrl, reviewNote, verificationMethod]] of Object.entries(refreshedOfficialSourceReviews)) {
  const record = modelSources.find((item) => item.id === sourceId);
  if (!record) continue;
  const historicalReviewDate = sourceId === 'anthropic-deprecations' ? '2026-10-09' : '2026-09-23';
  if (record.verifiedAt > historicalReviewDate) continue;
  record.pageTitle = pageTitle;
  record.finalUrl = finalUrl;
  record.verifiedAt = historicalReviewDate;
  record.accessedAt = record.verifiedAt;
  record.reviewNote = reviewNote;
  record.verificationMethod = verificationMethod;
  record.verificationStatus = 'verified';
  record.crossChecked = verificationMethod === 'cross-checked';
}

for (const [id, label] of [
  ['fable-5-1', 'Claude Fable 5.1'], ['opus-5-5', 'Claude Opus 5.5'],
  ['sonnet-5-5', 'Claude Sonnet 5.5'], ['haiku-5-5', 'Claude Haiku 5.5']
]) {
  modelSources.push(source({ id: `anthropic-${id}`, vendorSlug: 'anthropic',
    title: `${label} - Claude Platform Docs`, url: `https://platform.claude.com/docs/en/models/${id}/overview`,
    kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: true,
    reviewNote: '当次读取专属概览，与官方Pricing/生命周期交叉核对ID、模态、上下文、输出、知识截止、发布日期、默认思考及访问条件。' }));
}

modelSources.push(source({ id: 'google-gemini-3-1-pro-preview', vendorSlug: 'google',
  title: 'Gemini 3.1 Pro preview | Gemini API', url: 'https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview',
  kind: 'model-card', verifiedAt: '2026-10-09', reviewNote: '当次专属卡与thinking/价格交叉核对上下文、输出、模态和工具能力；File Search仅AI Studio。' }));
modelSources.push(source({ id: 'google-thinking', vendorSlug: 'google', title: 'Gemini thinking',
  url: 'https://ai.google.dev/gemini-api/docs/thinking', kind: 'capability', verifiedAt: '2026-10-09',
  reviewNote: '当次读取Controlling thinking逐型号等级表，不继承上一代minimal。' }));

const octoberFieldSourceReviews = {
  'google-changelog': '当次读取发布日志确认3.8 Flash于9月2日GA，3.5 Flash-Lite于7月21日GA；不是专属模型页最后更新日期。',
  'deepseek-model-list': '读取当次官方示例的精确1048576/393216、模态和low/high/max；不是执行账户API返回。与价格/更新日志交叉核对。',
  'deepseek-v4-pricing': '当次核实Pro仍可用、当前0813版本，逐型号高峰/非高峰USD价格及UTC时段；不构造Batch单价。',
  'google-gemini-3-8-flash': '专属模型卡与thinking/价格交叉核对1048576/65536、五种输入、工具能力与仅low/medium/high。',
  'google-gemini-3-5-flash-lite': '专属卡与thinking/价格交叉核对，Computer Use为Preview；输入0.3输出2.5缓存0.03。',
  'google-pricing': '逐型号确认Standard/Batch/Priority、Pro 200K阈值；3.8入门价至2026-12-31，常规价2027-01-01生效，未混成永久价。',
  'anthropic-mythos-5-1': '专属概览与Fable概览/价格交叉核对：规格和价格相同；API仅验证组织可访问，不是所有账号开放。',
  'anthropic-pricing': '当次读取逐型号标准/缓存5m和1h/Batch与Opus Fast费率；Haiku输入100K分档；未向其他型号推断。',
  'openai-gpt-6-astra': '模型卡与定价、changelog交叉核对上下文、输出、知识截止、推理等级、端点工具能力及各处理档位。',
  'openai-gpt-6-1-sol': '模型卡与定价、changelog交叉核对；发布2026-09-29，effort不支持none/minimal，工具调用须Responses。',
  'openai-gpt-6-luna': '模型卡与定价、changelog交叉核对；发布2026-09-22，Luna支持none，Chat Completions工具仅effort=none。',
  'openai-pricing-gpt-6-1-sol': '与统一Pricing表交叉核对Standard、缓存、Batch、Flex、Fast的短/长上下文费率；不是GPT-6 Sol价格。',
  'openai-pricing-current': '当次读取定价表Standard/Batch/Flex/Fast短长上下文及缓存写入；地区驻留额外10%，不混入全球标准价。',
  'openai-changelog': '当次读取发布与更新条目：Astra 9月3日、Luna 9月22日、6.1 Sol 9月29日；访问日期不是官方更新时间。',
  'openai-gpt-oss-120b': '当次模型卡确认131072上下文/输出、117B/5.1B、Apache2与原生工具；不把端点导航或零配额视为托管API承诺。',
  'openai-gpt-oss-20b': '当次模型卡确认131072上下文/输出、21B/3.6B、Apache2与原生工具；不继承托管Computer Use/Batch等能力。'
};
for (const [id, reviewNote] of Object.entries(octoberFieldSourceReviews)) {
  const record = modelSources.find(item => item.id === id);
  Object.assign(record, { verifiedAt: '2026-10-09', accessedAt: '2026-10-09', updatedAt: null,
    verificationMethod: id.includes('gpt-oss') ? 'manual' : 'cross-checked',
    crossChecked: !id.includes('gpt-oss'), verificationStatus: 'verified',
    pageTitle: record.title, finalUrl: record.url, reviewNote });
}

for (const [id, name, path] of [
  ['mistral-medium-3-5', 'Mistral Medium 3.5', 'mistral-medium-3-5-26-04'],
  ['mistral-small-4', 'Mistral Small 4', 'mistral-small-4-0-26-03'],
  ['mistral-large-3', 'Mistral Large 3', 'mistral-large-3-25-12'],
  ['mistral-ministral-3-14b', 'Ministral 3 14B', 'ministral-3-14b-25-12'],
  ['mistral-ministral-3-8b', 'Ministral 3 8B', 'ministral-3-8b-25-12'],
  ['mistral-ministral-3-3b', 'Ministral 3 3B', 'ministral-3-3b-25-12'],
  ['mistral-codestral-25-08', 'Codestral', 'codestral-25-08']
]) {
  const record = source({ id, vendorSlug: 'mistral-ai', title: `${name} - Mistral AI | Mistral Docs`,
    url: `https://docs.mistral.ai/models/${path}`, kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false,
    reviewNote: '当次打开专属卡核实API ID、上下文、公开标准输入/输出价、发布日期及明确列出的能力；未推算缓存/Batch单价。' });
  const existing = modelSources.find(item => item.id === id);
  if (existing) Object.assign(existing, record); else modelSources.push(record);
}
modelSources.push(source({ id: 'mistral-changelog', vendorSlug: 'mistral-ai', title: 'Changelog | Mistral Docs',
  url: 'https://docs.mistral.ai/resources/changelogs', kind: 'release', verifiedAt: '2026-10-09',
  reviewNote: '与Large 4专属卡交叉核对：10月6日Public Preview、权重coming soon、两周促销；没有推算精确促销结束时间。' }));
Object.assign(modelSources.find(item => item.id === 'mistral-pricing'), source({ id: 'mistral-pricing',
  vendorSlug: 'mistral-ai', title: 'API pricing | Mistral Docs', url: 'https://docs.mistral.ai/inference/pricing',
  kind: 'pricing', verifiedAt: '2026-10-09', reviewNote: 'API标准价表与专属卡交叉核对七个GA模型和Large4：包含精确缓存输入价，不使用Vibe订阅价格。' }));
Object.assign(modelSources.find(item => item.id === 'mistral-selection-guide'), source({ id: 'mistral-selection-guide',
  vendorSlug: 'mistral-ai', title: 'Model Selection Guide | Mistral Docs', url: 'https://docs.mistral.ai/inference/model-selection-guide',
  kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false, reviewNote: '当次读取Medium3.5区块：总128B、ACTIVE128B；导航能力列表不是每项支持证据。' }));
modelSources.push(source({ id: 'xai-grok-4-7', vendorSlug: 'xai', title: 'Grok 4.7 | SpaceXAI Docs',
  url: 'https://docs.x.ai/developers/models/grok-4.7', kind: 'model-card', verifiedAt: '2026-10-09',
  reviewNote: '与价格页交叉核对500000上下文、low/medium/high/xhigh、缓存与Batch不支持。' }));
for (const id of ['xai-grok-build', 'xai-pricing']) {
  Object.assign(modelSources.find(item => item.id === id), {
    accessedAt: '2026-10-09', verifiedAt: '2026-10-09', updatedAt: id === 'xai-pricing' ? '2026-09-29' : null,
    crossChecked: true, verificationMethod: 'cross-checked',
    reviewNote: '当次专属卡/价格交叉复核ID、别名、Batch不支持、标准/缓存/长上下文价；卡片>200K与价格页≥200K存在边界文字差异，保留说明。' });
}
Object.assign(modelSources.find(item => item.id === 'mistral-large-4'), {
  updatedAt: null, accessedAt: '2026-10-09', verifiedAt: '2026-10-09', crossChecked: true,
  verificationMethod: 'cross-checked', reviewNote: '专属卡明确区分原价与Sale；changelog明确权重coming soon与两周促销。' });
for (const id of ['meta-muse-spark-1-3', 'meta-muse-spark-1-3-release']) {
  Object.assign(modelSources.find(item => item.id === id), {
    verificationStatus: 'needs-review', crossChecked: false, verificationMethod: 'manual',
    publishedAt: null, updatedAt: null, accessedAt: '2026-10-09', verifiedAt: null,
    reviewNote: '2026-10-09本次读取受限/事件入口跳转首页，未成功读取1.3版本正文；不能用旧登记说明或1.1资料验证1.3字段。目录名称保留但事实待复核。' });
}

for (const [id, title, url, kind, note] of [
  ['alibaba-qwen-3-8-max', 'qwen3.8-max Model Info', 'https://help.aliyun.com/en/model-studio/qwen3-8-max', 'model-card', '专属卡与统一价格页核对精确上下文、输出、snapshot、CNY地区价格及北京mutable ID的Batch限制。'],
  ['alibaba-qwen-3-8-flash', 'qwen3.8-flash model information', 'https://help.aliyun.com/en/model-studio/qwen3-8-flash', 'model-card', '实际读取英文卡的精确限制、能力和各地域Price(CNY)；不把新加坡价格换算或误标USD。'],
  ['alibaba-qwen-3-7-plus', 'qwen3.7-plus 模型信息', 'https://help.aliyun.com/zh/model-studio/qwen3-7-plus', 'model-card', '读取mutable及snapshot能力差异、地区CNY价格；东京模型卡与统一价格页不一致，东京价格待复核。'],
  ['alibaba-pricing', '模型调用价格', 'https://help.aliyun.com/zh/model-studio/model-pricing', 'pricing', '实际读取原价、地区/部署范围、mutable Batch与K/M计费区间定义。Plus东京价格有冲突，不标交叉一致。'],
  ['alibaba-thinking', '深度思考', 'https://help.aliyun.com/zh/model-studio/deep-thinking', 'model-card', '支持模型表明确三型号混合思考默认开启；未推断统一reasoning effort等级。'],
  ['zhipu-glm-5-3', 'GLM-5.3', 'https://docs.bigmodel.cn/cn/guide/models/text/glm-5.3.md', 'model-card', '读取官方Markdown正文：仅明确1M/128K缩写，不把缩写推算成已核实精确整数。'],
  ['zhipu-glm-5-3-flash', 'GLM-5.3-Flash/FlashX', 'https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash.md', 'model-card', '读取官方Markdown正文；FlashX是不同计价型号，不当Flash别名。'],
  ['zhipu-pricing', '模型价格', 'https://docs.bigmodel.cn/cn/guide/start/pricing.md', 'pricing', '读取官方CNY标准/缓存价；限时免费存储不当永久0价格，Coding Plan积分折扣不当API折扣。'],
  ['zhipu-changelog', '产品动态', 'https://docs.bigmodel.cn/cn/update/new-releases.md', 'release', '官方Markdown发布记录明确8月19日GLM-5.3和8月26日GLM-5.3-Flash。']
]) {
  const record = source({ id, vendorSlug: id.startsWith('alibaba') ? 'alibaba-cloud' : 'zhipu-ai',
    title, url, kind, verifiedAt: '2026-10-09', updatedAt: null,
    crossChecked: id !== 'alibaba-thinking', reviewNote: note });
  const existing = modelSources.find(item => item.id === id);
  if (existing) Object.assign(existing, record); else modelSources.push(record);
}

modelSources.push(source({ id: 'openai-gpt-oss-release', vendorSlug: 'openai',
  title: 'Introducing gpt-oss | OpenAI', url: 'https://openai.com/index/introducing-gpt-oss/',
  kind: 'release', publishedAt: '2025-08-05', verifiedAt: '2026-10-09',
  reviewNote: '当次打开发布正文并与开发者专属模型卡交叉核对发布日期、原生推理和本地部署内存；发布文说明托管API仍需区别对待，未向开放权重外推统一托管能力。' }));
modelSources.push(source({ id: 'openai-data-controls', vendorSlug: 'openai',
  title: 'Data controls in the OpenAI platform', url: 'https://developers.openai.com/api/docs/guides/your-data',
  kind: 'model-card', verifiedAt: '2026-10-09', crossChecked: false,
  reviewNote: '当次读取数据驻留模型/端点表：GPT-6.1 Sol只支持US/EU数据驻留；这是数据处理范围，不是用户所在地或无条件账号访问名单。' }));

for (const [id, title, url, crossChecked, reviewNote] of [
  ['anthropic-effort', 'Effort - Claude Platform Docs', 'https://platform.claude.com/docs/en/build-with-claude/effort', true, '逐型号支持表明确五个当前型号的low/medium/high/xhigh/max；与专属卡默认effort交叉核对，默认值不是完整等级。'],
  ['anthropic-structured-outputs', 'Structured outputs - Claude Platform Docs', 'https://platform.claude.com/docs/en/build-with-claude/structured-outputs', true, 'Compatibility点名五个当前型号；JSON schema/strict tool use及合作平台限制单独说明。'],
  ['anthropic-web-search-tool', 'Web search tool - Claude Platform Docs', 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool', true, 'Opus5.5精确ID请求示例与Claude4.6及以后动态过滤范围、代码执行兼容表交叉核对；未执行账号API请求。'],
  ['anthropic-computer-use-tool', 'Computer use tool - Claude Platform Docs', 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool', true, '兼容表点名五个当前型号；客户端执行，5.5新toolset和不同平台限制不能省略。'],
  ['anthropic-code-execution-tool', 'Code execution tool - Claude Platform Docs', 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool', true, '兼容表点名五个当前型号；Claude API及指定Hosted on Anthropic部署支持，不外推全部云平台。'],
  ['anthropic-glossary', 'Glossary - Claude Platform Docs', 'https://platform.claude.com/docs/en/about-claude/glossary', false, '正文明确Claude API不提供微调；不外推Bedrock现型号的微调支持。'],
  ['anthropic-supported-countries', 'Supported countries and regions / Supported Regions Policy', 'https://www.anthropic.com/supported-countries', false, '读取支持地区政策；全部产品/API与授权转售渠道受地区政策限制，不把云渠道名单当地理地区。'],
  ['anthropic-weights-publication', 'GLM-5.3 and the spread of advanced cyber capabilities', 'https://www.anthropic.com/research/glm-5-3-and-the-spread-of-advanced-cyber-capabilities', true, '厂商通用政策明确Claude权重不向用户提供，与当前专属模型卡托管渠道交叉核对；不借研究中的其他型号基准外推当前型号成绩。'],
  ['anthropic-opus-5-5-system-prompts', 'Claude Opus 5.5 system prompts', 'https://platform.claude.com/docs/en/release-notes/system-prompts/claude-opus-5-5', false, '正文说明该型号用于claude.ai与Claude apps；system prompt版本日不是页面更新时间。'],
  ['anthropic-fable-5-1-system-prompts', 'Claude Fable 5.1 system prompts', 'https://platform.claude.com/docs/en/release-notes/system-prompts/claude-fable-5-1', false, '正文说明该型号用于claude.ai与Claude apps。'],
  ['anthropic-sonnet-5-5-system-prompts', 'Claude Sonnet 5.5 system prompts', 'https://platform.claude.com/docs/en/release-notes/system-prompts/claude-sonnet-5-5', false, '正文说明该型号用于claude.ai与Claude apps。'],
  ['anthropic-haiku-5-5-system-prompts', 'Claude Haiku 5.5 system prompts', 'https://platform.claude.com/docs/en/release-notes/system-prompts/claude-haiku-5-5', false, '正文说明该型号用于claude.ai与Claude apps。']
]) {
  modelSources.push(source({ id, vendorSlug: 'anthropic', title, url, kind: 'model-card',
    verifiedAt: '2026-10-09', crossChecked, reviewNote,
    publishedAt: id === 'anthropic-weights-publication' ? '2026-09-29' : null }));
}
for (const [id, pageTitle, publishedAt] of [
  ['meta-llama-4-release', 'The Llama 4 herd: The beginning of a new era of natively multimodal AI innovation', '2025-04-05'],
  ['meta-muse-spark', 'Introducing Muse Spark: Scaling Towards Personal Superintelligence', '2026-04-08'],
  ['meta-muse-spark-1-1', 'Introducing Muse Spark 1.1', '2026-07-09'],
  ['meta-muse-spark-1-1-release', 'Introducing Muse Spark 1.1', '2026-07-09']
]) {
  Object.assign(modelSources.find(item => item.id === id), {
    pageTitle, publishedAt, accessedAt: '2026-10-09', verifiedAt: '2026-10-09',
    verificationStatus: 'verified', verificationMethod: 'manual', crossChecked: false,
    reviewNote: '当次文档工具已读取发布正文；仅支持该历史版本，不用于Muse Spark1.3事实。普通HTTP结果独立保留。'
  });
}

for (const [id, vendorSlug, title, url, publishedAt, updatedAt, crossChecked, reviewNote] of [
  ['xai-grok-4-7-guide', 'xai', 'Grok 4.7 Developer Guide | SpaceXAI Docs', 'https://docs.x.ai/developers/grok-4-7', null, '2026-10-05', true, '与发布记录核对无独立文本输出上限、Web Search及Code Execution。'],
  ['xai-collections-search', 'xai', 'Collections Search Tool | SpaceXAI Docs', 'https://docs.x.ai/developers/tools/collections-search', null, '2026-02-12', false, '正文精确示例model=grok-4.7、file_search、vector store；限定Responses API集合搜索。'],
  ['xai-regional-endpoints', 'xai', 'Regional Endpoints | SpaceXAI Docs', 'https://docs.x.ai/developers/advanced-api-usage/regions', null, '2026-09-28', false, '4.7支持global/US推理端点；服务器工具、Files与Collections不保证全程驻留US。'],
  ['google-model-tuning', 'google', 'Fine-tuning with the Gemini API | Google AI for Developers', 'https://ai.google.dev/gemini-api/docs/model-tuning', null, '2026-04-28', true, 'Gemini API/AI Studio无可微调型号，与三张当前Cloud卡Tuning Not supported交叉核对。'],
  ['google-computer-use', 'google', 'Computer Use | Gemini API | Google AI for Developers', 'https://ai.google.dev/gemini-api/docs/computer-use', null, '2026-10-01', true, '最新支持名单未列Pro3.1，与Cloud明确不支持及旧Gemini3指南泛化描述存在范围冲突，统一字段不强判false。'],
  ['google-cloud-gemini-3-8-flash', 'google', 'Gemini 3.8 Flash | Gemini Enterprise Agent Platform | Google Cloud Documentation', 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-8-flash', null, '2026-10-07', true, 'Cloud部署位置global/us/eu；不当作Gemini API客户端国家名单。'],
  ['google-cloud-gemini-3-5-flash-lite', 'google', 'Gemini 3.5 Flash-Lite | Gemini Enterprise Agent Platform | Google Cloud Documentation', 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-5-flash-lite', null, '2026-10-07', true, 'Cloud部署位置global/us/eu；至少退役承诺不是确定关闭日。'],
  ['google-cloud-gemini-3-1-pro', 'google', 'Gemini 3.1 Pro | Gemini Enterprise Agent Platform | Google Cloud Documentation', 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-1-pro', null, '2026-10-07', true, 'Cloud部署位置仅global；该平台Computer Use与Tuning均Not supported，不外推Gemini API所有能力。'],
  ['mistral-reasoning', 'mistral-ai', 'Reasoning | Mistral Docs', 'https://docs.mistral.ai/studio/conversations/reasoning', null, null, true, 'Medium3.5/Small4支持none/high；none为最小思考且不输出thinking chunk。Large4-0未确认与本站Large4 ID为同一别名。'],
  ['mistral-small-4-release', 'mistral-ai', 'Introducing Mistral Small 4', 'https://mistral.ai/news/mistral-small-4/', '2026-03-16', null, true, '核对思考、模态、自部署微调及列举硬件；激活6B/含嵌入输出8B与当前卡6.5B不同，不能标交叉一致。'],
  ['mistral-agent-tools', 'mistral-ai', 'Agents Tools Overview | Mistral Docs', 'https://docs.mistral.ai/studio/agents/agent-tools', null, null, true, '与四张精确型号卡Built-In Tools交叉核对；Web Search、Document Library、Code Interpreter仅限Agents/Conversations。'],
  ['mistral-3-release', 'mistral-ai', 'Introducing Mistral 3', 'https://mistral.ai/news/mistral-3/', '2025-12-02', null, true, '明确Ministral三种dense总参数与模态，Large3 NVFP4自托管配置；dense不等于已核实独立激活参数。'],
  ['mistral-medium-3-5-release', 'mistral-ai', 'Remote agents in Vibe. Powered by Mistral Medium 3.5.', 'https://mistral.ai/news/vibe-remote-agents-mistral-medium-3-5/', null, null, true, '读取自托管as few as four GPUs和text-to-text，不借模型卡发布日期伪造文章日期。'],
  ['mistral-codestral-25-08-release', 'mistral-ai', 'Announcing Codestral 25.08 and the Complete Mistral Coding Stack for Enterprise', 'https://mistral.ai/news/codestral-25-08/', '2025-07-30', null, true, '明确企业cloud/VPC/on-prem部署，不证明公开下载权重或许可证。'],
  ['mistral-codestral-lifecycle', 'mistral-ai', 'Legal Center — Codestral', 'https://legal.mistral.ai/ai-governance/models/codestral/', null, null, false, '2508状态Active、Retirement N/A；2501也为Active，与旧目录Deprecated说明冲突，本轮不扩展目录。']
]) {
  modelSources.push(source({ id, vendorSlug, title, url, kind: publishedAt ? 'release' : 'model-card',
    publishedAt, updatedAt, verifiedAt: '2026-10-09', crossChecked, reviewNote }));
}
Object.assign(modelSources.find(item => item.id === 'xai-release-notes'), {
  pageTitle: 'Release Notes | SpaceXAI Docs', verifiedAt: '2026-10-09', accessedAt: '2026-10-09',
  updatedAt: '2026-10-08', crossChecked: true, verificationMethod: 'cross-checked',
  reviewNote: '与4.7开发指南核对9月21日进入API和无独立文本输出上限；5月19日记录明确Build0.1 early access。'
});
Object.assign(modelSources.find(item => item.id === 'mistral-model-overview'), {
  pageTitle: 'Models Overview | Mistral Docs', finalUrl: 'https://docs.mistral.ai/models',
  accessedAt: '2026-10-09', verifiedAt: '2026-10-09', verificationMethod: 'manual', crossChecked: false,
  reviewNote: '文档工具沿允许官方跳转读取概览正文；网络审计fetch失败另行保留，未改写为HTTP成功。'
});
for (const [id, updatedAt] of [
  ['google-gemini-3-8-flash', '2026-09-02'], ['google-gemini-3-5-flash-lite', '2026-07-30'],
  ['google-gemini-3-1-pro-preview', '2026-08-18'], ['google-gemini-3', '2026-09-23']
]) Object.assign(modelSources.find(item => item.id === id), { updatedAt,
  verifiedAt: '2026-10-09', accessedAt: '2026-10-09' });

for (const [id, vendorSlug, title, url, publishedAt, crossChecked, reviewNote] of [
  ['deepseek-v4-1-flash-release-zh', 'deepseek', 'DeepSeek V4.1 Flash：更强、更快、更普惠', 'https://api-docs.deepseek.com/zh-cn/news/news260910/', '2026-09-10', false, '中文发布正文明确模型开源和社区推理适配；2k GPU为大规模部署联系建议，不是最低配置。旧Pro路由计划以较新更新日志为准。'],
  ['deepseek-responses-api', 'deepseek', 'Responses API | DeepSeek API Docs', 'https://api-docs.deepseek.com/api/create-response/', null, false, '正文明确内置tool类型被忽略，仅支持function；限定托管Responses接口，不断言模型无法由外部Agent连接工具。'],
  ['alibaba-model-releases', 'alibaba-cloud', '模型上下架与更新', 'https://help.aliyun.com/zh/model-studio/newly-released-models', null, true, '型号上线表与型号卡交叉核对；不从snapshot日期截取上线日期。'],
  ['alibaba-chat-completions', 'alibaba-cloud', 'OpenAI兼容-Chat', 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions', null, true, 'reasoning_effort明确3.8 Max/Flash三个实际等级，high/max映射xhigh，none关闭思考；未向3.7 Plus外推。'],
  ['alibaba-responses-api', 'alibaba-cloud', '创建响应', 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-responses', null, true, '读取支持型号、内置工具、区域端点；vector_store_ids仅允许一个，与专门知识检索/代码解释器正文核对。'],
  ['alibaba-file-search', 'alibaba-cloud', '知识检索', 'https://help.aliyun.com/zh/model-studio/file-search', null, false, '支持名单明确三条当前Qwen；仅Responses API百炼知识库检索。'],
  ['alibaba-code-interpreter', 'alibaba-cloud', '代码解释器', 'https://help.aliyun.com/zh/model-studio/qwen-code-interpreter', null, true, '适用范围点名三条Qwen，与Responses说明交叉核对；Flash仅Responses、3.8需要思考。'],
  ['zhipu-function-calling', 'zhipu-ai', '工具调用', 'https://docs.bigmodel.cn/cn/guide/capabilities/function-calling/', null, true, '精确glm-5.3请求与tool_calls处理，与型号卡能力支持表交叉核对。'],
  ['zhipu-batch-faq', 'zhipu-ai', 'Batch API', 'https://docs.bigmodel.cn/cn/faq/batch-api-issues', null, false, '当前名单未列GLM5.3/Flash，不据通用五折政策确认型号支持或推算价格。']
]) modelSources.push(source({ id, vendorSlug, title, url, kind: publishedAt ? 'release' : 'model-card',
  publishedAt, verifiedAt: '2026-10-09', crossChecked, reviewNote }));
for (const [id, title, url, reviewNote] of [
  ['deepseek-changelog', '更新日志 | DeepSeek API Docs', 'https://api-docs.deepseek.com/zh-cn/updates/', '2026-08-13条目明确Pro在APP/WEB/API同步更新；较新日志保留Pro API，不能使用旧9月14日替换计划伪造关闭日期。'],
  ['zhipu-glm-5-3', 'GLM-5.3', 'https://docs.bigmodel.cn/cn/guide/models/text/glm-5.3/', 'HTML正文确认Function Calling、结构化输出，与精确工具调用指南交叉核对；1M/128K仍未定义精确整数。'],
  ['zhipu-glm-5-3-flash', 'GLM-5.3-Flash/FlashX', 'https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash', 'HTML正文确认Function Calling并称开源前沿模型；未核实允许域名内的权重交付，不继续确认false。'],
  ['moonshot-kimi-k3', 'Moonshot AI', 'https://www.moonshot.cn/', '最新研究条目/介绍正文确认7月16日、K3定位和体验入口，与K3仓库身份交叉核对；不使用百炼网关价格覆写原生价格。']
]) Object.assign(modelSources.find(item => item.id === id), {
  title, pageTitle: title, url, finalUrl: url, updatedAt: null, verifiedAt: '2026-10-09',
  accessedAt: '2026-10-09', crossChecked: true, verificationMethod: 'cross-checked', reviewNote
});

export const modelSourceById = new Map(modelSources.map((item) => [item.id, item]));
