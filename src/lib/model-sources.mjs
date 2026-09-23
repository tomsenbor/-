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
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'github.com') {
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
  source({ id: 'openai-gpt-6-luna', vendorSlug: 'openai', title: 'GPT-6 Luna Model', url: 'https://developers.openai.com/api/docs/models/gpt-6-luna', kind: 'model-card', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型页、模型目录和发布记录中的 API ID 与参数。' }),
  source({ id: 'openai-pricing-current', vendorSlug: 'openai', title: 'Pricing | OpenAI API', url: 'https://developers.openai.com/api/docs/pricing', kind: 'pricing', verifiedAt: '2026-09-23', reviewNote: '交叉核对官方定价表中 GPT-6 Astra、Sol、Luna 的 Standard、Batch、Flex、Fast mode 短/长上下文输入、缓存输入、缓存写入和输出单价。' }),
  source({ id: 'openai-changelog', vendorSlug: 'openai', title: 'Changelog | OpenAI API', url: 'https://developers.openai.com/api/docs/changelog', kind: 'release', updatedAt: '2026-09-22', verifiedAt: '2026-09-23', reviewNote: '人工核对 GPT-6 发布记录与官方模型页。' }),
  source({ id: 'openai-gpt-5-6-sol', vendorSlug: 'openai', title: 'GPT-5.6 Sol Model', url: 'https://developers.openai.com/api/docs/models/gpt-5.6-sol', kind: 'model-card' }),
  source({ id: 'openai-gpt-5-6-compare', vendorSlug: 'openai', title: 'Compare models', url: 'https://developers.openai.com/api/docs/models/compare', kind: 'model-card' }),
  source({ id: 'openai-gpt-5-3-codex', vendorSlug: 'openai', title: 'GPT-5.3-Codex Model', url: 'https://developers.openai.com/api/docs/models/gpt-5.3-codex', kind: 'model-card' }),
  source({ id: 'openai-gpt-oss-120b', vendorSlug: 'openai', title: 'gpt-oss-120b Model', url: 'https://developers.openai.com/api/docs/models/gpt-oss-120b', kind: 'model-card' }),
  source({ id: 'openai-gpt-oss-20b', vendorSlug: 'openai', title: 'gpt-oss-20b Model', url: 'https://developers.openai.com/api/docs/models/gpt-oss-20b', kind: 'model-card' }),
  source({ id: 'openai-deprecations', vendorSlug: 'openai', title: 'Deprecations', url: 'https://developers.openai.com/api/docs/deprecations', kind: 'deprecation' }),

  source({ id: 'anthropic-model-overview', vendorSlug: 'anthropic', title: 'Models overview', url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview', kind: 'catalog' }),
  source({ id: 'anthropic-deprecations', vendorSlug: 'anthropic', title: 'Model deprecations', url: 'https://docs.anthropic.com/en/docs/about-claude/model-deprecations', kind: 'deprecation', verifiedAt: '2026-09-23', finalUrl: 'https://platform.claude.com/docs/en/about-claude/model-deprecations', pageTitle: 'Model deprecations - Claude Platform Docs', reviewNote: '人工核对官方状态表与迁移说明：规范 API ID 为 claude-opus-5、claude-fable-5、claude-mythos-5；未确认的版本后缀已从展示名和 ID 移除。' }),
  source({ id: 'anthropic-prompting-current', vendorSlug: 'anthropic', title: 'Prompting best practices for current Claude models', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables', kind: 'catalog', verifiedAt: '2026-09-23', reviewNote: '人工交叉核对官方文档当前 Claude 模型列表与模型专属指南。' }),
  source({ id: 'anthropic-sonnet-5', vendorSlug: 'anthropic', title: "What's new in Claude Sonnet 5", url: 'https://docs.anthropic.com/en/docs/about-claude/models/whats-new-sonnet-5', kind: 'model-card' }),
  source({ id: 'anthropic-sonnet-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Sonnet 5', url: 'https://www.anthropic.com/news/claude-sonnet-5', kind: 'release', publishedAt: '2026-06-30' }),
  source({ id: 'anthropic-opus-4-8-release', vendorSlug: 'anthropic', title: 'Introducing Claude Opus 4.8', url: 'https://www.anthropic.com/news/claude-opus-4-8', kind: 'release', publishedAt: '2026-05-28' }),
  source({ id: 'anthropic-haiku-4-5-release', vendorSlug: 'anthropic', title: 'Introducing Claude Haiku 4.5', url: 'https://www.anthropic.com/news/claude-haiku-4-5', kind: 'release', publishedAt: '2025-10-15' }),
  source({ id: 'anthropic-model-ids', vendorSlug: 'anthropic', title: 'Model IDs and versioning', url: 'https://docs.anthropic.com/en/docs/about-claude/models/model-ids-and-versions', kind: 'model-card' }),
  source({ id: 'anthropic-pricing', vendorSlug: 'anthropic', title: 'Pricing', url: 'https://docs.anthropic.com/en/docs/about-claude/pricing', kind: 'pricing' }),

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
  source({ id: 'deepseek-changelog', vendorSlug: 'deepseek', title: 'Change Log', url: 'https://api-docs.deepseek.com/updates', finalUrl: 'https://api-docs.deepseek.com/updates/', kind: 'deprecation', updatedAt: '2026-04-24' }),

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
  source({ id: 'meta-muse-spark-1-3', vendorSlug: 'meta', title: 'Products & Solutions for AI Developers | Meta', url: 'https://ai.meta.com/llama/', kind: 'model-card', verifiedAt: '2026-09-23', pageTitle: 'Products & Solutions for AI Developers | Meta', finalUrl: 'https://ai.meta.com/llama/', crossChecked: true, reviewNote: '交叉核对 Meta 官方模型产品页与开发者入口：当前标示 Muse Spark 1.3，支持长程 agentic/coding 工作流与视频、图像、文档原生感知，Muse Spark on Meta Model API 为 public preview；页面未提供精确 API ID 或价格。' }),
  source({ id: 'meta-muse-spark-1-3-release', vendorSlug: 'meta', title: 'Introducing Muse Spark 1.3', url: 'https://ai.meta.com/events/', kind: 'release', publishedAt: '2026-09-02', verifiedAt: '2026-09-23', pageTitle: 'AI at Meta: Meta AI Products, Models and Research', finalUrl: 'https://ai.meta.com/events/', reviewNote: '交叉核对 Meta 官方事件索引与 Muse Spark 产品页；官方索引列出 Muse Spark 1.3 于 2026-09-02 发布。' }),
  source({ id: 'meta-llama-models', vendorSlug: 'meta', title: 'meta-llama/llama-models', url: 'https://github.com/meta-llama/llama-models', kind: 'model-card' }),

  source({ id: 'xai-grok-4-5', vendorSlug: 'xai', title: 'Grok 4.5', url: 'https://docs.x.ai/developers/models/grok-4.5', kind: 'model-card', updatedAt: '2026-07-16' }),
  source({ id: 'xai-models', vendorSlug: 'xai', title: 'Grok Models & Pricing', url: 'https://docs.x.ai/developers/models', kind: 'catalog', updatedAt: '2026-09-21', verifiedAt: '2026-09-23', reviewNote: '人工核对官方模型目录中的 Grok 4.7 名称、ID、上下文与价格。' }),
  source({ id: 'xai-release-notes', vendorSlug: 'xai', title: 'Release Notes', url: 'https://docs.x.ai/developers/release-notes', kind: 'release', updatedAt: '2026-09-21', verifiedAt: '2026-09-23', reviewNote: '人工核对官方发布记录中 Grok 4.7 的发布日期和能力摘要。' }),
  source({ id: 'xai-pricing', vendorSlug: 'xai', title: 'Pricing', url: 'https://docs.x.ai/developers/pricing', kind: 'pricing', updatedAt: '2026-07-08' }),
  source({ id: 'xai-grok-build', vendorSlug: 'xai', title: 'Grok Build 0.1', url: 'https://docs.x.ai/developers/models/grok-build-0.1', kind: 'model-card' }),

  source({ id: 'mistral-model-overview', vendorSlug: 'mistral-ai', title: 'Models Overview', url: 'https://docs.mistral.ai/models/overview', kind: 'catalog' }),
  source({ id: 'mistral-selection-guide', vendorSlug: 'mistral-ai', title: 'Model Selection Guide', url: 'https://docs.mistral.ai/models/model-selection-guide', kind: 'model-card' }),
  source({ id: 'mistral-medium-3-5', vendorSlug: 'mistral-ai', title: 'Mistral Medium 3.5', url: 'https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04', kind: 'model-card', publishedAt: '2026-04-28' }),
  source({ id: 'mistral-codestral-25-08', vendorSlug: 'mistral-ai', title: 'Codestral | Mistral Docs', url: 'https://docs.mistral.ai/models/codestral-25-08', kind: 'model-card', publishedAt: '2025-07-30', verifiedAt: '2026-09-23', pageTitle: 'Codestral - Mistral AI | Mistral Docs', finalUrl: 'https://docs.mistral.ai/models/codestral-25-08', reviewNote: '人工核对官方 Codestral v25.08 模型页，确认模型 ID codestral-2508、128K 上下文及当前 API 条目。' }),
  source({ id: 'mistral-known-limitations', vendorSlug: 'mistral-ai', title: 'Known limitations', url: 'https://docs.mistral.ai/resources/known-limitations', kind: 'model-card' }),
  source({ id: 'mistral-pricing', vendorSlug: 'mistral-ai', title: 'Mistral pricing', url: 'https://mistral.ai/pricing', kind: 'pricing', crossChecked: false }),

  source({ id: 'moonshot-kimi-k3', vendorSlug: 'moonshot-ai', title: 'Kimi K3 | Moonshot AI', url: 'https://www.moonshot.cn/', kind: 'release', publishedAt: '2026-07-16', crossChecked: false, note: '官方站确认 Kimi K3 发布、产品可用、2.8 万亿参数、原生多模态与 1M token 上下文；API model ID 和 API 价格未从本轮允许的开发者来源写入。' }),
  source({ id: 'moonshot-kimi-k3-current', vendorSlug: 'moonshot-ai', title: 'Kimi Agent overview | Moonshot AI', url: 'https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md', kind: 'catalog', verifiedAt: '2026-09-23', pageTitle: 'kimi-help-center/en-US/agent/overview.md at master · MoonshotAI', finalUrl: 'https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md', crossChecked: true, reviewNote: '交叉核对 Moonshot AI 官方帮助中心仓库与官网产品入口；确认 Kimi K3 当前仍驱动 Kimi App、Web、Work、Code 等产品。未据此推断 API model ID、价格或参数。' }),
  source({ id: 'moonshot-kimi-k3-repository', vendorSlug: 'moonshot-ai', title: 'MoonshotAI/Kimi-K3', url: 'https://github.com/MoonshotAI/Kimi-K3', kind: 'model-card', verifiedAt: '2026-09-23', reviewNote: '人工核对 Moonshot AI 官方 GitHub 仓库模型卡，确认开放权重与技术说明。' }),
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
  'anthropic-deprecations': ['Model deprecations - Claude Platform Docs', 'https://platform.claude.com/docs/en/about-claude/model-deprecations', '人工核对 Anthropic 当前状态表及迁移说明，更新规范 ID 为 claude-opus-5、claude-fable-5、claude-mythos-5；旧记录中的虚构小版本后缀未保留。', 'cross-checked'],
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
  record.pageTitle = pageTitle;
  record.finalUrl = finalUrl;
  record.verifiedAt = '2026-09-23';
  record.accessedAt = '2026-09-23';
  record.reviewNote = reviewNote;
  record.verificationMethod = verificationMethod;
  record.verificationStatus = 'verified';
  record.crossChecked = verificationMethod === 'cross-checked';
}

export const modelSourceById = new Map(modelSources.map((item) => [item.id, item]));
