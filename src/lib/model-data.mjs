import { MODEL_AUDIT_DATE, modelSourceById, modelSources } from './model-sources.mjs';

export const MODEL_LIFECYCLE_STATUSES = Object.freeze([
  'stable', 'preview', 'experimental', 'deprecated', 'retired', 'open-weight', 'needs-review'
]);

export const MODEL_FACT_STATUSES = Object.freeze([
  'verified', 'needs-review', 'official-unpublished', 'unpublished', 'not-applicable'
]);

const verificationMethodForSource = (sourceId) => modelSourceById.get(sourceId)?.crossChecked ? 'cross-checked' : 'manual';
const MODEL_NEXT_REVIEW_DATE = '2026-08-12';
const CURRENT_MODEL_REVIEW_DATE = '2026-09-23';
const CURRENT_MODEL_NEXT_REVIEW_DATE = '2026-09-30';

export const verifiedFact = (value, sourceId, unit = null, note = null) => ({
  value, unit, status: 'verified', sourceId, verifiedAt: MODEL_AUDIT_DATE, note,
  verificationMethod: verificationMethodForSource(sourceId)
});

const verifiedFactAt = (value, sourceId, unit = null, note = null) => ({
  ...verifiedFact(value, sourceId, unit, note), verifiedAt: CURRENT_MODEL_REVIEW_DATE
});
const verifiedFactOn = (value, sourceId, unit = null, note = null, verifiedAt = '2026-10-09') => ({
  ...verifiedFact(value, sourceId, unit, note), verifiedAt
});

const unpublishedFactAt = (note = '官方未公开', sourceId = null) => ({
  ...unpublishedFact(note, sourceId), verifiedAt: CURRENT_MODEL_REVIEW_DATE
});

const reviewFactAt = (note = '待复核', sourceId = null) => ({
  ...reviewFact(note, sourceId), verifiedAt: CURRENT_MODEL_REVIEW_DATE
});

export const unpublishedFact = (note = '官方未公开', sourceId = null) => ({
  value: null, unit: null, status: 'official-unpublished', sourceId, verifiedAt: MODEL_AUDIT_DATE, note,
  verificationMethod: verificationMethodForSource(sourceId)
});

const unpublishedFactOn = (note = '官方未公开', sourceId = null, verifiedAt = '2026-10-09') => ({
  ...unpublishedFact(note, sourceId), verifiedAt
});

export const reviewFact = (note = '待复核', sourceId = null) => ({
  value: null, unit: null, status: 'needs-review', sourceId, verifiedAt: MODEL_AUDIT_DATE, note,
  verificationMethod: verificationMethodForSource(sourceId)
});
const reviewFactOn = (note, sourceId, verifiedAt = '2026-10-09') => ({
  ...reviewFact(note, sourceId), verifiedAt
});

export const notApplicableFact = (note, sourceId = null) => ({
  value: null, unit: null, status: 'not-applicable', sourceId, verifiedAt: MODEL_AUDIT_DATE, note,
  verificationMethod: verificationMethodForSource(sourceId)
});

const moonshotVerifiedFact = (value, unit = null, note = null) => ({
  ...verifiedFact(value, 'moonshot-kimi-k3', unit, note),
  verificationMethod: 'manual'
});

const moonshotUnpublishedFact = (note) => ({
  value: null,
  unit: null,
  status: 'unpublished',
  sourceId: 'moonshot-kimi-k3',
  verifiedAt: MODEL_AUDIT_DATE,
  note,
  verificationMethod: 'manual'
});

const isFact = (value) => value && typeof value === 'object' && !Array.isArray(value) && 'status' in value && 'verifiedAt' in value;
export function getModelFieldReviewPeriod(field) {
  if (field.startsWith('pricing')) return 7;
  return ({ officialModelId: 7, deprecationDate: 7, shutdownDate: 7,
    contextWindow: 14, maxOutputTokens: 14, knowledgeCutoff: 30, benchmarks: 30 })[field] || 30;
}
export function isModelFieldOverdue(fact, field, asOf) {
  if (fact?.status === 'not-applicable' || !fact?.verifiedAt) return false;
  return (Date.parse(asOf) - Date.parse(fact.verifiedAt)) / 86400000 > getModelFieldReviewPeriod(field);
}
const asFact = (value, sourceId, unit = null, note = null) => isFact(value) ? value : verifiedFact(value, sourceId, unit, note);

export const modelVendors = [
  { id: 'openai', name: 'OpenAI', families: ['GPT-6', 'Codex', 'gpt-oss'], positioning: '前沿推理、智能编程与开放权重模型。', logoPath: null },
  { id: 'anthropic', name: 'Anthropic', families: ['Claude'], positioning: '面向复杂工作、编程与低延迟任务的 Claude 家族。', logoPath: null },
  { id: 'google', name: 'Google', families: ['Gemini'], positioning: '原生多模态与长上下文 Gemini 模型。', logoPath: null },
  { id: 'deepseek', name: 'DeepSeek', families: ['DeepSeek V4.1'], positioning: '面向长上下文推理与多模态 API 工作流。', logoPath: '/icons/ai-tools/deepseek.svg' },
  { id: 'alibaba-cloud', name: 'Alibaba Cloud', families: ['Qwen 3.8', 'Qwen'], positioning: '覆盖旗舰、快速多模态与开放权重模型。', logoPath: '/icons/ai-tools/tongyi-qianwen.svg' },
  { id: 'meta', name: 'Meta', families: ['Muse', 'Llama 4'], positioning: 'Muse 目录记录与开放权重 Llama 系列。', logoPath: '/icons/ai-tools/meta-ai.svg' },
  { id: 'xai', name: 'xAI', families: ['Grok'], positioning: '通用推理、编程与 agentic 工作负载模型。', logoPath: null },
  { id: 'mistral-ai', name: 'Mistral AI', families: ['Mistral', 'Ministral', 'Codestral'], positioning: '开放权重通用、轻量与代码模型组合。', logoPath: '/icons/ai-tools/mistral-le-chat.svg' },
  { id: 'moonshot-ai', name: 'Moonshot AI', families: ['Kimi'], positioning: '面向长程编程、知识工作与深度推理的多模态 Kimi 模型。', logoPath: '/icons/ai-tools/kimi.svg' },
  { id: 'zhipu-ai', name: 'Zhipu AI', families: ['GLM'], positioning: '长上下文、工具调用与多模态 GLM 模型。', logoPath: '/icons/ai-tools/zhipu-qingyan.svg' }
];

const emptyPricing = (status = 'official-unpublished', note = '官方公开价格未完成字段级核对', sourceId = null) => ({
  status,
  currency: null,
  billingUnit: null,
  standard: { input: null, cachedInput: null, output: null },
  batch: { input: null, output: null },
  longContext: { threshold: null, input: null, cachedInput: null, output: null },
  priority: { input: null, output: null },
  processingTiers: null,
  freeTier: null,
  region: null,
  sourceId,
  verifiedAt: MODEL_AUDIT_DATE,
  note,
  verificationMethod: verificationMethodForSource(sourceId)
});

const tokenPricing = ({
  input, output, cachedInput = null, currency = 'USD', batchInput = null, batchOutput = null, processingTiers = null,
  threshold = null, longInput = null, longCachedInput = null, longOutput = null,
  priorityInput = null, priorityOutput = null, region = 'global', freeTier = null, sourceId, note = null,
  variants = [], cacheWrites = null, explicitCaching = null, displayQualifier = null
}) => ({
  status: 'verified',
  currency,
  billingUnit: '1M tokens',
  standard: { input, cachedInput, output },
  batch: { input: batchInput, output: batchOutput },
  longContext: { threshold, input: longInput, cachedInput: longCachedInput, output: longOutput },
  priority: { input: priorityInput, output: priorityOutput },
  processingTiers,
  variants, cacheWrites, explicitCaching, displayQualifier,
  freeTier,
  region,
  sourceId,
  verifiedAt: MODEL_AUDIT_DATE,
  note,
  verificationMethod: verificationMethodForSource(sourceId)
});

const tokenPricingAt = (options) => ({
  ...tokenPricing(options), verifiedAt: CURRENT_MODEL_REVIEW_DATE
});
const tokenPricingOn = options => ({ ...tokenPricing(options), verifiedAt: '2026-10-09' });

const emptyPricingAt = (status, note, sourceId) => ({
  ...emptyPricing(status, note, sourceId), verifiedAt: CURRENT_MODEL_REVIEW_DATE
});

const commercialDefaults = (sourceId) => ({
  functionCalling: verifiedFact(true, sourceId),
  toolCalling: verifiedFact(true, sourceId),
  structuredOutput: verifiedFact(true, sourceId),
  apiAvailable: verifiedFact(true, sourceId),
  webAvailable: unpublishedFact('官方网页产品可用性未作统一核对', sourceId),
  openWeights: verifiedFact(false, sourceId),
  localDeployment: notApplicableFact('官方未提供可本地部署权重', sourceId)
});

function createModel({
  slug, name, officialModelId, officialAliases = [], snapshotId = null, snapshotIds = [], vendorSlug,
  family, familySlug, productLine = slug, version, lifecycleStatus = 'stable', releaseChannel = 'stable',
  releaseDate = unpublishedFact(), deprecationDate = unpublishedFact(), shutdownDate = unpublishedFact(),
  replacementModelSlug = null, deprecationSourceId = null, summary, positioning = null, taskIds = [], type = '通用模型',
  knowledgeCutoff = unpublishedFact(), contextWindow = unpublishedFact(), maxOutputTokens = unpublishedFact(),
  inputModalities, outputModalities, reasoningModes = unpublishedFact(), reasoningEffortLevels = unpublishedFact(),
  features = {}, apiAvailable = undefined, webAvailable = undefined, openWeights = undefined,
  license = unpublishedFact(), parameterCount = unpublishedFact(), activeParameterCount = unpublishedFact(),
  localDeployment = undefined, regions = unpublishedFact(), pricing = emptyPricing(), sourceIds,
  expertCount = undefined, weightDownloadId = undefined,
  benchmarks = [], limitations = [], recommendedScenarios = [], versionRelations = [], detailLevel = 'standard',
  lastVerifiedAt = MODEL_AUDIT_DATE, nextReviewAt = MODEL_NEXT_REVIEW_DATE
}) {
  const resolvedSourceIds = [...new Set(sourceIds)];
  const resolvedSnapshotIds = [...new Set([snapshotId, ...snapshotIds].filter(Boolean))];
  const primarySourceId = resolvedSourceIds[0];
  const defaults = commercialDefaults(primarySourceId);
  const resolved = {
    functionCalling: features.functionCalling ?? defaults.functionCalling,
    toolCalling: features.toolCalling ?? defaults.toolCalling,
    structuredOutput: features.structuredOutput ?? defaults.structuredOutput,
    webSearch: features.webSearch ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    fileSearch: features.fileSearch ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    computerUse: features.computerUse ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    codeExecution: features.codeExecution ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    fineTuning: features.fineTuning ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    batchApi: features.batchApi ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    promptCaching: features.promptCaching ?? unpublishedFact('官方模型页未明确统一支持状态', primarySourceId),
    apiAvailable: apiAvailable ?? defaults.apiAvailable,
    webAvailable: webAvailable ?? defaults.webAvailable,
    openWeights: openWeights ?? defaults.openWeights,
    localDeployment: localDeployment ?? defaults.localDeployment
  };
  const facts = [
    officialModelId, positioning, releaseDate, knowledgeCutoff, contextWindow, maxOutputTokens, inputModalities, outputModalities,
    reasoningModes, reasoningEffortLevels, ...Object.values(resolved), license, parameterCount,
    activeParameterCount, regions
  ];
  const verifiedCount = facts.filter((fact) => fact?.status === 'verified').length;
  const unknownCount = facts.filter((fact) => ['official-unpublished', 'unpublished'].includes(fact?.status)).length;

  return {
    slug, name, displayName: name, officialModelId, officialAliases: [...new Set(officialAliases)],
    snapshotId: resolvedSnapshotIds[0] || null, snapshotIds: resolvedSnapshotIds,
    vendorSlug, vendorId: vendorSlug, family, familySlug, productLine, version,
    lifecycleStatus, releaseChannel, releaseDate,
    deprecationDate, shutdownDate, replacementModelSlug, deprecationSourceId,
    knowledgeCutoff, contextWindow, maxOutputTokens, inputModalities, outputModalities,
    reasoningModes, reasoningEffortLevels, ...resolved, license, parameterCount,
    activeParameterCount, localDeployment: resolved.localDeployment, regions,
    ...(expertCount ? { expertCount } : {}), ...(weightDownloadId ? { weightDownloadId } : {}),
    lastVerifiedAt, nextReviewAt, sourceIds: resolvedSourceIds,
    pricing, summary, positioning, taskIds, type, benchmarks, limitations, recommendedScenarios,
    versionRelations, detailLevel,
    aliases: [...new Set(officialAliases)],
    verification: {
      status: unknownCount ? '部分核实' : '已核实',
      checkedAt: lastVerifiedAt,
      nextReviewAt,
      confidence: unknownCount ? 'partial' : 'verified',
      verifiedFieldCount: verifiedCount,
      sourceCount: resolvedSourceIds.length
    },
    sources: resolvedSourceIds.map((id) => modelSourceById.get(id)).filter(Boolean)
  };
}

const oaFeatures = (sourceId) => ({
  functionCalling: verifiedFact(true, sourceId), toolCalling: verifiedFact(true, sourceId),
  structuredOutput: verifiedFact(true, sourceId), webSearch: verifiedFact(true, sourceId),
  fileSearch: verifiedFact(true, sourceId), computerUse: verifiedFact(true, sourceId),
  codeExecution: verifiedFact(true, sourceId), fineTuning: verifiedFact(false, sourceId),
  batchApi: verifiedFact(true, sourceId), promptCaching: verifiedFact(true, sourceId)
});

const gpt56 = ({ slug, name, id, aliases = [], priceIn, priceCached, priceOut, detailLevel = 'standard' }) => createModel({
  slug, name, officialModelId: id, officialAliases: aliases, vendorSlug: 'openai', family: 'GPT-5.6',
  familySlug: 'gpt-5-6', version: '5.6', summary: `${name} 是 GPT-5.6 家族的当前模型，支持长上下文、可配置推理与工具调用。`,
  taskIds: ['reasoning', 'coding', 'writing', 'multimodal'], type: '推理 / 多模态', detailLevel,
  contextWindow: verifiedFact(1050000, 'openai-gpt-5-6-compare', 'tokens'),
  maxOutputTokens: verifiedFact(128000, 'openai-gpt-5-6-compare', 'tokens'),
  knowledgeCutoff: verifiedFact('2026-02-16', 'openai-gpt-5-6-compare', 'date'),
  inputModalities: verifiedFact(['text', 'image'], 'openai-model-catalog'),
  outputModalities: verifiedFact(['text'], 'openai-model-catalog'),
  reasoningModes: verifiedFact(['standard', 'pro'], 'openai-gpt-5-6-sol'),
  reasoningEffortLevels: verifiedFact(['none', 'low', 'medium', 'high', 'xhigh', 'max'], 'openai-model-catalog'),
  features: oaFeatures('openai-gpt-5-6-sol'),
  regions: verifiedFact(['supported OpenAI API regions'], 'openai-model-catalog'),
  pricing: tokenPricing({ input: priceIn, cachedInput: priceCached, output: priceOut, threshold: 272000, longInput: priceIn * 2, longCachedInput: priceCached * 2, longOutput: priceOut * 1.5, sourceId: 'openai-gpt-5-6-sol', note: '超过 272K 输入时，整次请求按长上下文费率计费；cache write 另有规则。' }),
  sourceIds: ['openai-model-catalog', 'openai-gpt-5-6-sol', 'openai-gpt-5-6-compare']
});

const existingModels = [
  gpt56({ slug: 'gpt-5-6-sol', name: 'GPT-5.6 Sol', id: 'gpt-5.6-sol', aliases: ['gpt-5.6'], priceIn: 5, priceCached: 0.5, priceOut: 30, detailLevel: 'featured' }),
  gpt56({ slug: 'gpt-5-6-terra', name: 'GPT-5.6 Terra', id: 'gpt-5.6-terra', priceIn: 2.5, priceCached: 0.25, priceOut: 15 }),
  gpt56({ slug: 'gpt-5-6-luna', name: 'GPT-5.6 Luna', id: 'gpt-5.6-luna', priceIn: 1, priceCached: 0.1, priceOut: 6 }),
  createModel({
    slug: 'gpt-5-3-codex', name: 'GPT-5.3-Codex', officialModelId: 'gpt-5.3-codex', vendorSlug: 'openai', family: 'Codex', familySlug: 'codex', version: '5.3',
    summary: '面向 agentic 编程任务的 Codex 专用模型，支持文本与图像输入及可配置推理。', taskIds: ['coding', 'reasoning'], type: '编程 / 推理',
    contextWindow: verifiedFact(400000, 'openai-gpt-5-3-codex', 'tokens'), maxOutputTokens: verifiedFact(128000, 'openai-gpt-5-3-codex', 'tokens'),
    knowledgeCutoff: verifiedFact('2025-08-31', 'openai-gpt-5-3-codex', 'date'), inputModalities: verifiedFact(['text', 'image'], 'openai-gpt-5-3-codex'), outputModalities: verifiedFact(['text'], 'openai-gpt-5-3-codex'),
    reasoningModes: verifiedFact(['reasoning'], 'openai-gpt-5-3-codex'), reasoningEffortLevels: verifiedFact(['low', 'medium', 'high', 'xhigh'], 'openai-gpt-5-3-codex'),
    features: oaFeatures('openai-gpt-5-3-codex'), pricing: tokenPricing({ input: 1.75, cachedInput: 0.175, output: 14, sourceId: 'openai-gpt-5-3-codex' }),
    regions: verifiedFact(['supported OpenAI API regions'], 'openai-model-catalog'), sourceIds: ['openai-gpt-5-3-codex', 'openai-model-catalog']
  }),
  createModel({
    slug: 'gpt-oss-120b', name: 'gpt-oss-120b', officialModelId: 'gpt-oss-120b', vendorSlug: 'openai', family: 'gpt-oss', familySlug: 'gpt-oss', version: '120b', lifecycleStatus: 'open-weight', releaseChannel: 'stable',
    summary: 'OpenAI 的 Apache 2.0 开放权重推理模型，可在单张 H100 级 GPU 上部署。', taskIds: ['reasoning', 'coding', 'value'], type: '开放权重 / 推理',
    knowledgeCutoff: verifiedFact('2024-06-01', 'openai-gpt-oss-120b', 'date'), contextWindow: verifiedFact(131072, 'openai-gpt-oss-120b', 'tokens'), maxOutputTokens: verifiedFact(131072, 'openai-gpt-oss-120b', 'tokens'),
    inputModalities: verifiedFact(['text'], 'openai-gpt-oss-120b'), outputModalities: verifiedFact(['text'], 'openai-gpt-oss-120b'), reasoningModes: verifiedFact(['reasoning'], 'openai-gpt-oss-120b'),
    reasoningEffortLevels: verifiedFact(['low', 'medium', 'high'], 'openai-gpt-oss-120b'), features: { ...oaFeatures('openai-gpt-oss-120b'), fineTuning: verifiedFact(true, 'openai-gpt-oss-120b') },
    apiAvailable: verifiedFact(false, 'openai-gpt-oss-120b'), openWeights: verifiedFact(true, 'openai-gpt-oss-120b'), license: verifiedFact('Apache-2.0', 'openai-gpt-oss-120b'),
    parameterCount: verifiedFact(117000000000, 'openai-gpt-oss-120b', 'parameters'), activeParameterCount: verifiedFact(5100000000, 'openai-gpt-oss-120b', 'parameters'),
    localDeployment: verifiedFact('单张 H100 级 GPU', 'openai-gpt-oss-120b'), regions: notApplicableFact('开放权重本地部署不受托管 API 地区字段限制', 'openai-gpt-oss-120b'),
    pricing: emptyPricing('not-applicable', '开放权重模型没有 OpenAI 统一托管 token 单价', 'openai-gpt-oss-120b'), sourceIds: ['openai-gpt-oss-120b', 'openai-model-catalog']
  }),
  createModel({
    slug: 'gpt-oss-20b', name: 'gpt-oss-20b', officialModelId: 'gpt-oss-20b', vendorSlug: 'openai', family: 'gpt-oss', familySlug: 'gpt-oss', version: '20b', lifecycleStatus: 'open-weight', releaseChannel: 'stable',
    summary: 'OpenAI 面向低延迟、本地和专用场景的中型开放权重推理模型。', taskIds: ['reasoning', 'coding', 'value'], type: '开放权重 / 推理',
    knowledgeCutoff: verifiedFact('2024-06-01', 'openai-gpt-oss-20b', 'date'), contextWindow: verifiedFact(131072, 'openai-gpt-oss-20b', 'tokens'), maxOutputTokens: verifiedFact(131072, 'openai-gpt-oss-20b', 'tokens'),
    inputModalities: verifiedFact(['text'], 'openai-gpt-oss-20b'), outputModalities: verifiedFact(['text'], 'openai-gpt-oss-20b'), reasoningModes: verifiedFact(['reasoning'], 'openai-gpt-oss-20b'),
    reasoningEffortLevels: verifiedFact(['low', 'medium', 'high'], 'openai-gpt-oss-20b'), features: { ...oaFeatures('openai-gpt-oss-20b'), fineTuning: verifiedFact(true, 'openai-gpt-oss-20b') },
    apiAvailable: verifiedFact(false, 'openai-gpt-oss-20b'), openWeights: verifiedFact(true, 'openai-gpt-oss-20b'), license: verifiedFact('Apache-2.0', 'openai-gpt-oss-20b'),
    parameterCount: verifiedFact(21000000000, 'openai-gpt-oss-20b', 'parameters'), activeParameterCount: verifiedFact(3600000000, 'openai-gpt-oss-20b', 'parameters'),
    localDeployment: verifiedFact('官方提供开放权重，面向本地与专用部署', 'openai-gpt-oss-20b'), regions: notApplicableFact('开放权重本地部署不受托管 API 地区字段限制', 'openai-gpt-oss-20b'),
    pricing: emptyPricing('not-applicable', '开放权重模型没有 OpenAI 统一托管 token 单价', 'openai-gpt-oss-20b'), sourceIds: ['openai-gpt-oss-20b', 'openai-model-catalog']
  }),

  ...[
    ['claude-sonnet-5', 'Claude Sonnet 5', 'claude-sonnet-5', null, 1000000, 128000, '2026-01', 3, 15, 'anthropic-sonnet-5', '2026-06-30', 'anthropic-sonnet-5-release', ['reasoning', 'coding', 'writing'], 'standard'],
    ['claude-opus-4-8', 'Claude Opus 4.8', 'claude-opus-4-8', null, 1000000, 128000, '2026-01', 5, 25, 'anthropic-model-overview', '2026-05-28', 'anthropic-opus-4-8-release', ['reasoning', 'coding'], 'standard'],
    ['claude-haiku-4-5', 'Claude Haiku 4.5', 'claude-haiku-4-5-20251001', 'claude-haiku-4-5', 200000, 64000, '2025-02', 1, 5, 'anthropic-model-overview', '2025-10-15', 'anthropic-haiku-4-5-release', ['writing', 'value'], 'standard']
  ].map(([slug, name, id, alias, context, output, cutoff, inputPrice, outputPrice, sourceId, released, releaseSourceId, taskIds, detailLevel]) => createModel({
    slug, name, officialModelId: id, officialAliases: alias ? [alias] : [], snapshotId: slug === 'claude-haiku-4-5' ? id : null,
    vendorSlug: 'anthropic', family: 'Claude', familySlug: 'claude', version: name.replace('Claude ', ''), summary: `${name} 是 Anthropic 当前 Claude 模型之一，支持文本与图像输入。`,
    taskIds, type: '通用 / 多模态', detailLevel, releaseDate: verifiedFact(released, releaseSourceId, 'date'),
    contextWindow: verifiedFact(context, sourceId, 'tokens'), maxOutputTokens: verifiedFact(output, sourceId, 'tokens'), knowledgeCutoff: verifiedFact(cutoff, sourceId, 'month'),
    inputModalities: verifiedFact(['text', 'image'], sourceId), outputModalities: verifiedFact(['text'], sourceId), reasoningModes: verifiedFact(['adaptive thinking'], sourceId),
    reasoningEffortLevels: unpublishedFact('各模型思考参数支持方式不同，按模型文档设置', sourceId), features: { functionCalling: verifiedFact(true, sourceId), toolCalling: verifiedFact(true, sourceId), promptCaching: verifiedFact(true, 'anthropic-pricing'), batchApi: verifiedFact(true, 'anthropic-pricing') },
    pricing: tokenPricing({ input: inputPrice, output: outputPrice, cachedInput: inputPrice / 10, batchInput: inputPrice / 2, batchOutput: outputPrice / 2, sourceId: 'anthropic-pricing' }),
    regions: verifiedFact(['Claude API', 'AWS', 'Google Cloud', 'Microsoft Foundry'], 'anthropic-model-overview'), sourceIds: [sourceId, releaseSourceId, 'anthropic-model-overview', 'anthropic-model-ids', 'anthropic-pricing']
  })),

  createModel({
    slug: 'gemini-3-1-pro-preview', name: 'Gemini 3.1 Pro Preview', officialModelId: 'gemini-3.1-pro-preview', officialAliases: ['gemini-pro-latest'], vendorSlug: 'google', family: 'Gemini 3', familySlug: 'gemini-3', version: '3.1 Pro', lifecycleStatus: 'preview', releaseChannel: 'preview',
    summary: '面向复杂多模态推理、agentic 与编程任务的 Gemini Pro 预览模型。', taskIds: ['reasoning', 'coding', 'multimodal'], type: '推理 / 多模态', detailLevel: 'featured',
    releaseDate: verifiedFact('2026-02-19', 'google-changelog', 'date'), contextWindow: verifiedFact(1048576, 'google-gemini-3', 'tokens'), maxOutputTokens: verifiedFact(65536, 'google-gemini-3', 'tokens'), knowledgeCutoff: verifiedFact('2025-01', 'google-gemini-3', 'month'),
    inputModalities: verifiedFact(['text', 'image', 'video', 'audio'], 'google-gemini-3'), outputModalities: verifiedFact(['text'], 'google-gemini-3'), reasoningModes: verifiedFact(['thinking'], 'google-gemini-3'),
    pricing: tokenPricing({ input: 2, output: 12, threshold: 200000, longInput: 4, longOutput: 18, sourceId: 'google-pricing' }), sourceIds: ['google-models', 'google-gemini-3', 'google-pricing', 'google-changelog']
  }),
  createModel({
    slug: 'gemini-3-6-flash', name: 'Gemini 3.6 Flash', officialModelId: 'gemini-3.6-flash', vendorSlug: 'google', family: 'Gemini 3', familySlug: 'gemini-3', version: '3.6 Flash',
    summary: 'Google 当前稳定的高性能 Flash 模型，面向快速 agentic、编程和空间推理任务。', taskIds: ['coding', 'multimodal', 'value'], type: '通用 / 多模态',
    contextWindow: verifiedFact(1048576, 'google-gemini-3-6-flash', 'tokens'), maxOutputTokens: verifiedFact(65536, 'google-gemini-3-6-flash', 'tokens'),
    inputModalities: verifiedFact(['text', 'image', 'video', 'audio', 'pdf'], 'google-gemini-3-6-flash'), outputModalities: verifiedFact(['text'], 'google-gemini-3-6-flash'), reasoningModes: verifiedFact(['thinking'], 'google-gemini-3-6-flash'),
    features: { functionCalling: verifiedFact(true, 'google-gemini-3-6-flash'), toolCalling: verifiedFact(true, 'google-gemini-3-6-flash'), structuredOutput: verifiedFact(true, 'google-gemini-3-6-flash'), webSearch: verifiedFact(true, 'google-gemini-3-6-flash'), fileSearch: verifiedFact(true, 'google-gemini-3-6-flash'), computerUse: verifiedFact(true, 'google-gemini-3-6-flash', null, 'Preview'), codeExecution: verifiedFact(true, 'google-gemini-3-6-flash'), batchApi: verifiedFact(true, 'google-gemini-3-6-flash'), promptCaching: verifiedFact(true, 'google-gemini-3-6-flash') },
    pricing: tokenPricing({ input: 1.5, output: 7.5, sourceId: 'google-latest-models' }), sourceIds: ['google-latest-models', 'google-gemini-3-6-flash', 'google-pricing']
  }),
  createModel({
    slug: 'gemini-3-5-flash-lite', name: 'Gemini 3.5 Flash-Lite', officialModelId: 'gemini-3.5-flash-lite', vendorSlug: 'google', family: 'Gemini 3', familySlug: 'gemini-3', version: '3.5 Flash-Lite',
    summary: '面向高吞吐、低延迟与成本敏感型子代理和文档解析任务的稳定轻量模型。', taskIds: ['multimodal', 'value'], type: '轻量 / 多模态',
    contextWindow: verifiedFact(1048576, 'google-gemini-3-5-flash-lite', 'tokens'), maxOutputTokens: verifiedFact(65536, 'google-gemini-3-5-flash-lite', 'tokens'),
    inputModalities: verifiedFact(['text', 'image', 'video', 'audio', 'pdf'], 'google-gemini-3-5-flash-lite'), outputModalities: verifiedFact(['text'], 'google-gemini-3-5-flash-lite'), reasoningModes: verifiedFact(['thinking'], 'google-gemini-3-5-flash-lite'),
    features: { functionCalling: verifiedFact(true, 'google-gemini-3-5-flash-lite'), toolCalling: verifiedFact(true, 'google-gemini-3-5-flash-lite'), structuredOutput: verifiedFact(true, 'google-gemini-3-5-flash-lite'), webSearch: verifiedFact(true, 'google-gemini-3-5-flash-lite'), fileSearch: verifiedFact(true, 'google-gemini-3-5-flash-lite'), computerUse: verifiedFact(false, 'google-gemini-3-5-flash-lite'), codeExecution: verifiedFact(true, 'google-gemini-3-5-flash-lite'), batchApi: verifiedFact(true, 'google-gemini-3-5-flash-lite'), promptCaching: verifiedFact(true, 'google-gemini-3-5-flash-lite') },
    pricing: tokenPricing({ input: 0.3, output: 2.5, sourceId: 'google-latest-models' }), sourceIds: ['google-latest-models', 'google-gemini-3-5-flash-lite', 'google-pricing']
  }),

  ...[
    ['deepseek-v4-pro', 'DeepSeek V4 Pro', 1600000000000, 49000000000, 0.435, 0.003625, 0.87, ['reasoning', 'coding', 'chinese']],
    ['deepseek-v4-flash', 'DeepSeek V4 Flash', 284000000000, 13000000000, 0.14, 0.0028, 0.28, ['reasoning', 'coding', 'chinese', 'value']]
  ].map(([slug, name, params, active, input, cached, output, taskIds]) => createModel({
    slug, name, officialModelId: slug, officialAliases: slug === 'deepseek-v4-flash' ? ['deepseek-chat', 'deepseek-reasoner'] : [], vendorSlug: 'deepseek', family: 'DeepSeek V4', familySlug: 'deepseek-v4', version: name.endsWith('Pro') ? 'V4 Pro' : 'V4 Flash', lifecycleStatus: 'preview', releaseChannel: 'preview',
    releaseDate: verifiedFact('2026-04-24', 'deepseek-v4-release', 'date'), summary: `${name} 是 DeepSeek V4 预览系列的开放权重长上下文模型。`, taskIds, type: '推理 / 开放权重',
    contextWindow: verifiedFact(1000000, 'deepseek-v4-pricing', 'tokens'), maxOutputTokens: verifiedFact(384000, 'deepseek-v4-pricing', 'tokens'), inputModalities: verifiedFact(['text'], 'deepseek-v4-pricing'), outputModalities: verifiedFact(['text'], 'deepseek-v4-pricing'),
    reasoningModes: verifiedFact(['thinking', 'non-thinking'], 'deepseek-v4-pricing'), reasoningEffortLevels: verifiedFact(['high', 'max'], 'deepseek-v4-release'), features: { functionCalling: verifiedFact(true, 'deepseek-v4-pricing'), toolCalling: verifiedFact(true, 'deepseek-v4-pricing'), structuredOutput: verifiedFact(true, 'deepseek-v4-pricing'), promptCaching: verifiedFact(true, 'deepseek-v4-pricing') },
    openWeights: verifiedFact(true, 'deepseek-v4-release'), parameterCount: verifiedFact(params, 'deepseek-v4-release', 'parameters'), activeParameterCount: verifiedFact(active, 'deepseek-v4-release', 'parameters'), localDeployment: verifiedFact('官方提供开放权重，硬件要求见技术报告', 'deepseek-v4-release'),
    pricing: tokenPricing({ input, cachedInput: cached, output, sourceId: 'deepseek-v4-pricing' }), regions: verifiedFact(['DeepSeek official API'], 'deepseek-v4-pricing'), sourceIds: ['deepseek-v4-release', 'deepseek-v4-pricing', 'deepseek-changelog']
  })),

  ...[
    ['qwen3-7-max', 'Qwen3.7 Max', 'qwen3.7-max', 'qwen3.7-max-2026-06-08', ['reasoning', 'coding', 'chinese'], '旗舰 / 推理', 12, 36, null, null, null, ['text']],
    ['qwen3-7-plus', 'Qwen3.7 Plus', 'qwen3.7-plus', 'qwen3.7-plus-2026-05-26', ['reasoning', 'chinese', 'value', 'multimodal'], '通用 / 推理', 2, 8, 256000, 6, 24, ['text', 'image', 'video']],
    ['qwen3-6-flash', 'Qwen3.6 Flash', 'qwen3.6-flash', 'qwen3.6-flash-2026-04-16', ['chinese', 'value', 'multimodal'], '轻量 / 推理', 1.2, 7.2, 256000, 4.8, 28.8, ['text', 'image', 'video']]
  ].map(([slug, name, id, snapshot, taskIds, type, inputPrice, outputPrice, threshold, longInput, longOutput, modalities]) => createModel({
    slug, name, officialModelId: id, snapshotIds: snapshot ? [snapshot] : [],
    vendorSlug: 'alibaba-cloud', family: 'Qwen', familySlug: 'qwen', version: name.replace('Qwen', ''), summary: `${name} 是阿里云百炼当前可用的千问模型。`, taskIds, type,
    releaseDate: slug === 'qwen3-7-max' ? unpublishedFact('mutable model ID 的正式发布日期未单独标注；固定版本 ID 仅作为版本关系保留', 'alibaba-models') : verifiedFact(snapshot.slice(-10), 'alibaba-models', 'date', '固定版本 ID 日期'),
    contextWindow: verifiedFact(1000000, 'alibaba-pricing', 'tokens'),
    inputModalities: verifiedFact(modalities, modalities.length > 1 ? 'alibaba-vision' : 'alibaba-models'), outputModalities: verifiedFact(['text'], 'alibaba-models'),
    reasoningModes: verifiedFact(['thinking', 'non-thinking'], slug === 'qwen3-7-max' ? 'alibaba-overview' : 'alibaba-models'), apiAvailable: verifiedFact(true, 'alibaba-models'),
    features: { batchApi: verifiedFact(true, 'alibaba-pricing'), promptCaching: verifiedFact(true, 'alibaba-pricing') },
    regions: verifiedFact(['cn-beijing', 'ap-southeast-1', 'ap-northeast-1', 'eu-central-1', 'us-east-1'], 'alibaba-models'),
    pricing: tokenPricing({
      input: inputPrice,
      output: outputPrice,
      currency: 'CNY',
      batchInput: threshold ? inputPrice / 2 : null,
      batchOutput: threshold ? outputPrice / 2 : null,
      threshold,
      longInput,
      longOutput,
      region: 'global',
      sourceId: 'alibaba-pricing',
      note: threshold
        ? '全球部署原价；长上下文费率适用于输入超过 256K tokens，Batch 数值为基础分段的 50%；不采用限时优惠价。'
        : '全球部署原价；不采用限时优惠价。'
    }),
    sourceIds: ['alibaba-models', 'alibaba-overview', 'alibaba-rate-limits', 'alibaba-pricing', ...(modalities.length > 1 ? ['alibaba-vision'] : [])]
  })),

  ...[
    ['llama-4-scout', 'Llama 4 Scout', 'Llama-4-Scout-17B-16E-Instruct', 10000000, 109000000000, 16],
    ['llama-4-maverick', 'Llama 4 Maverick', 'Llama-4-Maverick-17B-128E-Instruct', 1000000, 400000000000, 128]
  ].map(([slug, name, id, context, total, experts]) => createModel({
    slug, name, officialModelId: reviewFactOn('本次官方权重资料未确认托管API model ID；下载Core ID另列，不能混用。', 'meta-llama-readme'), vendorSlug: 'meta', family: 'Llama 4', familySlug: 'llama-4', version: name.replace('Llama ', ''), lifecycleStatus: 'open-weight', releaseChannel: 'stable', releaseDate: verifiedFactOn('2025-04-05', 'meta-llama-models', 'date'),
    summary: `${name} 是 Meta 发布的原生多模态开放权重 MoE 模型。`, taskIds: ['multimodal', 'value'], type: '开放权重 / 多模态',
    contextWindow: verifiedFactOn(context, 'meta-llama-models', 'tokens', '官方模型卡以10M/1M表示，按十进制展示，不外推二进制精确上限。'), inputModalities: verifiedFactOn(['text', 'image'], 'meta-llama-models'), outputModalities: verifiedFactOn(['text', 'code'], 'meta-llama-models'),
    knowledgeCutoff: verifiedFactOn('2024-08', 'meta-llama-models', 'month'),
    parameterCount: verifiedFactOn(total, 'meta-llama-models', 'parameters'), activeParameterCount: verifiedFactOn(17000000000, 'meta-llama-models', 'parameters'),
    expertCount: verifiedFactOn(experts, 'meta-llama-models', 'experts'), weightDownloadId: verifiedFactOn(id, 'meta-llama-sku-types'),
    openWeights: verifiedFactOn(true, 'meta-llama-models'), license: verifiedFactOn('Llama 4 Community License', 'meta-llama-models'), apiAvailable: reviewFactOn('已确认权重可下载；本次允许来源未确认官方托管API状态，不记录第三方API。', 'meta-llama-readme'),
    localDeployment: slug === 'llama-4-scout'
      ? verifiedFactOn('INT4单卡80GB；FP8双卡80GB；BF16至少4GPU。实际需求取决于精度和上下文。', 'meta-llama-readme')
      : reviewFactOn('模型卡说明FP8可在H100 DGX主机运行，但本次未确认最低硬件配置。', 'meta-llama-models'),
    regions: notApplicableFact('开放权重本地部署', 'meta-llama-models'), pricing: { ...emptyPricing('needs-review', '本次未确认Meta官方统一托管API价格；本地硬件成本不属于token价格。', 'meta-llama-readme'), verifiedAt: '2026-10-09' },
    sourceIds: ['meta-llama-4-release', 'meta-llama-models', 'meta-llama-readme', 'meta-llama-sku-types']
  })),

  createModel({
    slug: 'grok-4-5', name: 'Grok 4.5', officialModelId: 'grok-4.5', officialAliases: ['grok-4.5-latest'], vendorSlug: 'xai', family: 'Grok', familySlug: 'grok', version: '4.5',
    releaseDate: verifiedFact('2026-07-08', 'xai-release-notes', 'date'), summary: 'xAI 当前面向编程、agentic 与知识工作的前沿模型。', taskIds: ['reasoning', 'coding', 'multimodal'], type: '推理 / 多模态',
    knowledgeCutoff: verifiedFact('2026-02-01', 'xai-grok-4-5', 'date'), contextWindow: verifiedFact(500000, 'xai-grok-4-5', 'tokens'), inputModalities: verifiedFact(['text', 'image'], 'xai-grok-4-5'), outputModalities: verifiedFact(['text'], 'xai-grok-4-5'),
    reasoningModes: verifiedFact(['reasoning'], 'xai-grok-4-5'), reasoningEffortLevels: verifiedFact(['low', 'medium', 'high'], 'xai-grok-4-5'), features: { functionCalling: verifiedFact(true, 'xai-grok-4-5'), structuredOutput: verifiedFact(true, 'xai-grok-4-5'), webSearch: verifiedFact(true, 'xai-grok-4-5'), codeExecution: verifiedFact(true, 'xai-grok-4-5'), promptCaching: verifiedFact(true, 'xai-grok-4-5') },
    pricing: tokenPricing({ input: 2, cachedInput: 0.3, output: 6, threshold: 200000, longInput: 4, longCachedInput: 0.6, longOutput: 12, sourceId: 'xai-pricing' }), regions: verifiedFact(['us-east-1', 'us-west-2'], 'xai-grok-4-5'), sourceIds: ['xai-grok-4-5', 'xai-pricing', 'xai-release-notes']
  }),
  createModel({
    slug: 'grok-build-0-1', name: 'Grok Build 0.1', officialModelId: 'grok-build-0.1', officialAliases: ['grok-build-latest', 'grok-code-fast-1', 'grok-code-fast', 'grok-code-fast-1-0825'], vendorSlug: 'xai', family: 'Grok Build', familySlug: 'grok-build', version: '0.1', lifecycleStatus: 'preview', releaseChannel: 'preview',
    releaseDate: verifiedFact('2026-05-19', 'xai-release-notes', 'date'), summary: '面向 agentic 软件工程与工作流任务的 Grok Build 早期访问模型。', taskIds: ['coding', 'value'], type: '编程 / 推理', contextWindow: verifiedFact(256000, 'xai-grok-build', 'tokens'),
    inputModalities: verifiedFact(['text', 'image'], 'xai-grok-build'), outputModalities: verifiedFact(['text'], 'xai-grok-build'), reasoningModes: verifiedFact(['reasoning'], 'xai-grok-build'), features: { functionCalling: verifiedFact(true, 'xai-grok-build'), structuredOutput: verifiedFact(true, 'xai-grok-build'), promptCaching: verifiedFact(true, 'xai-grok-build') },
    pricing: tokenPricing({ input: 1, cachedInput: 0.2, output: 2, sourceId: 'xai-pricing' }), regions: verifiedFact(['us-east-1', 'us-west-2'], 'xai-grok-build'), sourceIds: ['xai-grok-build', 'xai-pricing', 'xai-release-notes']
  }),

  ...[
    ['mistral-medium-3-5', 'Mistral Medium 3.5', 'mistral-medium-3-5', '26.04', ['reasoning', 'coding', 'multimodal'], 1.5, 7.5, 128000000000, 128000000000, '2026-04-28'],
    ['mistral-small-4', 'Mistral Small 4', 'mistral-small-2603', '26.03', ['reasoning', 'coding', 'value'], 0.15, 0.6, 119000000000, 6500000000, '2026-03'],
    ['mistral-large-3', 'Mistral Large 3', 'mistral-large-2512', '25.12', ['reasoning', 'coding', 'multimodal'], 0.5, 1.5, 675000000000, 41000000000, '2025-12'],
    ['ministral-3-14b', 'Ministral 3 14B', 'ministral-14b-2512', '25.12', ['multimodal', 'value'], 0.2, 0.2, 14000000000, 14000000000, '2025-12'],
    ['ministral-3-8b', 'Ministral 3 8B', 'ministral-8b-2512', '25.12', ['multimodal', 'value'], 0.15, 0.15, 8000000000, 8000000000, '2025-12'],
    ['ministral-3-3b', 'Ministral 3 3B', 'ministral-3b-2512', '25.12', ['multimodal', 'value'], 0.1, 0.1, 3000000000, 3000000000, '2025-12'],
    ['codestral-25-08', 'Codestral 25.08', 'codestral-2508', '25.08', ['coding'], null, null, null, null, '2025-07']
  ].map(([slug, name, id, version, taskIds, input, output, params, active, released]) => createModel({
    slug, name, officialModelId: id, vendorSlug: 'mistral-ai', family: slug.startsWith('ministral') ? 'Ministral' : slug.startsWith('codestral') ? 'Codestral' : 'Mistral', familySlug: slug.startsWith('ministral') ? 'ministral' : slug.startsWith('codestral') ? 'codestral' : 'mistral', version,
    lifecycleStatus: slug.startsWith('codestral') ? 'stable' : 'open-weight', releaseChannel: 'stable', releaseDate: verifiedFact(released, slug === 'mistral-medium-3-5' ? 'mistral-medium-3-5' : 'mistral-selection-guide', released.length === 10 ? 'date' : 'month'),
    summary: `${name} 是 Mistral 官方当前模型目录中的${slug.startsWith('codestral') ? '代码专用' : '开放权重'}模型。`, taskIds, type: slug.startsWith('codestral') ? '编程模型' : '开放权重 / 多模态',
    contextWindow: verifiedFact(slug.startsWith('codestral') ? 128000 : 256000, 'mistral-known-limitations', 'tokens'),
    inputModalities: verifiedFact(slug.startsWith('codestral') ? ['text'] : ['text', 'image'], 'mistral-selection-guide'), outputModalities: verifiedFact(['text'], 'mistral-selection-guide'), openWeights: verifiedFact(!slug.startsWith('codestral'), 'mistral-selection-guide'),
    license: slug === 'mistral-medium-3-5' ? verifiedFact('Modified MIT', 'mistral-selection-guide') : slug.startsWith('codestral') ? unpublishedFact('当前官方总览未列出开放权重许可证', 'mistral-model-overview') : verifiedFact('Apache-2.0', 'mistral-selection-guide'),
    parameterCount: params === null ? unpublishedFact('官方未公开', 'mistral-model-overview') : verifiedFact(params, 'mistral-selection-guide', 'parameters'), activeParameterCount: active === null ? unpublishedFact('官方未公开', 'mistral-model-overview') : verifiedFact(active, 'mistral-selection-guide', 'parameters'),
    localDeployment: slug.startsWith('codestral') ? notApplicableFact('官方当前目录将其列为托管代码模型', 'mistral-model-overview') : verifiedFact('官方提供模型权重；硬件要求见模型卡', 'mistral-selection-guide'),
    pricing: input === null ? emptyPricing('needs-review', '官方模型卡未在本次核查中确认标准 token 单价', 'mistral-pricing') : tokenPricing({ input, output, sourceId: 'mistral-selection-guide' }), regions: verifiedFact(slug.startsWith('codestral') ? ['Mistral API'] : ['Mistral API', 'self-hosted'], 'mistral-selection-guide'),
    sourceIds: ['mistral-model-overview', 'mistral-selection-guide', 'mistral-known-limitations', 'mistral-pricing']
  })),

  createModel({
    slug: 'kimi-k3',
    name: 'Kimi K3',
    officialModelId: verifiedFactOn('kimi-k3', 'moonshot-kimi-k3-repository'),
    vendorSlug: 'moonshot-ai',
    family: 'Kimi',
    familySlug: 'kimi',
    productLine: 'kimi-k3',
    version: 'K3',
    lifecycleStatus: 'stable',
    releaseChannel: 'official-product',
    releaseDate: moonshotVerifiedFact('2026-07-16', 'date'),
    summary: 'Moonshot AI 当前旗舰模型，面向长程编程、知识工作与深度推理。',
    positioning: moonshotVerifiedFact('长程编程、知识工作和深度推理'),
    taskIds: ['reasoning', 'coding', 'writing', 'multimodal'],
    type: '旗舰 / 原生多模态',
    knowledgeCutoff: reviewFactOn('当次官方仓库正文未确认知识截止；不等同于官方从未公开。', 'moonshot-kimi-k3-repository'),
    contextWindow: verifiedFactOn(1048576, 'moonshot-kimi-k3-repository', 'tokens'),
    maxOutputTokens: reviewFactOn('当次官方仓库正文未确认最大输出；不使用示例max_tokens代替上限。', 'moonshot-kimi-k3-repository'),
    inputModalities: verifiedFactOn(['text', 'image', 'video'], 'moonshot-kimi-k3-repository', null, 'README正文明确text/image/video；模型摘要表仅写Text, Image，此处保留差异说明。'),
    outputModalities: reviewFactOn('本次未从允许来源逐项确认输出模态。', 'moonshot-kimi-k3-repository'),
    reasoningModes: verifiedFactOn(['thinking (always on)'], 'moonshot-kimi-k3-repository'),
    reasoningEffortLevels: verifiedFactOn(['low', 'high', 'max'], 'moonshot-kimi-k3-repository', null, '默认max；始终开启thinking，要求保留reasoning_content。'),
    features: {
      functionCalling: verifiedFactOn(true, 'moonshot-kimi-k3-repository'),
      toolCalling: verifiedFactOn(true, 'moonshot-kimi-k3-repository', null, '工具调用轮次须原样保留完整assistant消息，包括reasoning_content和tool_calls。'),
      structuredOutput: moonshotUnpublishedFact('Structured Output 尚未在允许来源中确认。'),
      webSearch: moonshotUnpublishedFact('Web Search 尚未在允许来源中确认。'),
      fileSearch: moonshotUnpublishedFact('File Search 尚未在允许来源中确认。'),
      computerUse: moonshotUnpublishedFact('Computer Use 尚未在允许来源中确认。'),
      codeExecution: moonshotUnpublishedFact('Code Execution 尚未在允许来源中确认。'),
      fineTuning: moonshotUnpublishedFact('微调能力尚未在允许来源中确认。'),
      batchApi: moonshotUnpublishedFact('Batch API 尚未在允许来源中确认。'),
      promptCaching: moonshotUnpublishedFact('Prompt Caching 尚未在允许来源中确认。')
    },
    apiAvailable: verifiedFactOn(true, 'moonshot-kimi-k3-repository', null, '官方仓库确认OpenAI/Anthropic兼容API；未执行账号API请求。'),
    webAvailable: moonshotVerifiedFact(true),
    openWeights: verifiedFactOn(true, 'moonshot-kimi-k3-repository'),
    license: verifiedFactOn('Kimi K3 License', 'moonshot-kimi-k3-repository'),
    parameterCount: verifiedFactOn(2800000000000, 'moonshot-kimi-k3-repository', 'parameters'),
    activeParameterCount: verifiedFactOn(104000000000, 'moonshot-kimi-k3-repository', 'parameters'),
    localDeployment: verifiedFactOn('官方推荐vLLM、SGLang、TokenSpeed；最低硬件需求本次未核实。', 'moonshot-kimi-k3-repository'),
    regions: moonshotUnpublishedFact('Moonshot AI 官方 Kimi K3 页面未公开服务地区。'),
    pricing: { ...emptyPricing('needs-review', '已确认API存在；价格未在当次允许来源正文核实，不填零或推算价格。', 'moonshot-kimi-k3-repository'), verifiedAt: '2026-10-09' },
    recommendedScenarios: ['长程编程', '知识工作', '深度推理'],
    sourceIds: ['moonshot-kimi-k3', 'moonshot-kimi-k3-repository']
  }),

  ...[
    ['glm-5-2', 'GLM-5.2', 'glm-5.2', 'zhipu-glm-5-2', 1000000, 128000, ['reasoning', 'coding', 'chinese']],
    ['glm-5v-turbo', 'GLM-5V-Turbo', 'glm-5v-turbo', 'zhipu-glm-5v-turbo', null, null, ['coding', 'chinese', 'multimodal']]
  ].map(([slug, name, id, sourceId, context, output, taskIds]) => createModel({
    slug, name, officialModelId: id, vendorSlug: 'zhipu-ai', family: 'GLM 5', familySlug: 'glm-5', version: name.replace('GLM-', ''), summary: `${name} 是智谱开放平台当前推荐的${slug.includes('5v') ? '多模态 Coding' : '长任务与工具调用'}模型。`, taskIds, type: slug.includes('5v') ? '多模态 / 编程' : '推理 / 编程',
    contextWindow: context ? verifiedFact(context, sourceId, 'tokens') : unpublishedFact('官方概览未在同一条目公开上下文', sourceId), maxOutputTokens: output ? verifiedFact(output, sourceId, 'tokens') : unpublishedFact('官方概览未在同一条目公开最大输出', sourceId),
    inputModalities: verifiedFact(slug.includes('5v') ? ['text', 'image'] : ['text'], sourceId), outputModalities: verifiedFact(['text'], sourceId), reasoningModes: verifiedFact(['thinking', 'non-thinking'], 'zhipu-thinking'),
    reasoningEffortLevels: slug === 'glm-5-2' ? verifiedFact(['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'], 'zhipu-thinking') : unpublishedFact('reasoning effort 仅对部分模型公开', 'zhipu-thinking'),
    features: { functionCalling: verifiedFact(true, sourceId), toolCalling: verifiedFact(true, sourceId), structuredOutput: verifiedFact(true, sourceId), promptCaching: verifiedFact(true, sourceId) },
    pricing: emptyPricing('needs-review', 'API 标准按量价格待从官方价格页逐项核对；未使用 Coding Plan 抵扣系数', sourceId), regions: verifiedFact(['Zhipu official API'], sourceId), sourceIds: [sourceId, 'zhipu-model-overview', 'zhipu-thinking', 'zhipu-migration']
  }))
];

const contextPrice = ([input, cachedInput, cacheWrite, output]) => ({ input, cachedInput, cacheWrite, output });
const gpt6PricingTiers = {
      'gpt-6-astra': {
        standard: { shortContext: [10, 1, 12.5, 50], longContext: [20, 2, 25, 75] },
        batch: { shortContext: [5, 0.5, 6.25, 25], longContext: [10, 1, 12.5, 37.5] },
        flex: { shortContext: [5, 0.5, 6.25, 25], longContext: [10, 1, 12.5, 37.5] },
        fast: { shortContext: [20, 2, 25, 100], longContext: [40, 4, 50, 150] }
      },
      'gpt-6-sol': {
        standard: { shortContext: [2, 0.1, 2.5, 10], longContext: [4, 0.2, 5, 15] },
        batch: { shortContext: [1, 0.05, 1.25, 5], longContext: [2, 0.1, 2.5, 7.5] },
        flex: { shortContext: [1, 0.05, 1.25, 5], longContext: [2, 0.1, 2.5, 7.5] },
        fast: { shortContext: [4, 0.2, 5, 20], longContext: [8, 0.4, 10, 30] }
      },
      'gpt-6-luna': {
        standard: { shortContext: [0.1, 0.01, 0.125, 0.5], longContext: [0.2, 0.02, 0.25, 0.75] },
        batch: { shortContext: [0.05, 0.005, 0.0625, 0.25], longContext: [0.1, 0.01, 0.125, 0.375] },
        flex: { shortContext: [0.05, 0.005, 0.0625, 0.25], longContext: [0.1, 0.01, 0.125, 0.375] },
        fast: { shortContext: [0.2, 0.02, 0.25, 1], longContext: [0.4, 0.04, 0.5, 1.5] }
      }
};
const serializeGpt6PricingTiers = (tiers) => Object.fromEntries(Object.entries(tiers).map(([tier, contexts]) => [
  tier,
  Object.fromEntries(Object.entries(contexts).map(([context, prices]) => [context, contextPrice(prices)]))
]));

const latestModels = [
  ...[
    ['gpt-6-astra', 'GPT-6 Astra', 'gpt-6-astra', 10, 50, 'openai-gpt-6-astra', '2026-09-03', '2026-04-30', ['reasoning', 'coding'], '旗舰推理与复杂端到端任务模型。'],
    ['gpt-6-sol', 'GPT-6.1 Sol', 'gpt-6.1-sol', 2, 10, 'openai-gpt-6-1-sol', '2026-09-22', '2026-04-30', ['reasoning', 'coding'], '面向复杂编程与 agent 工作流的均衡模型。'],
    ['gpt-6-luna', 'GPT-6 Luna', 'gpt-6-luna', 0.1, 0.5, 'openai-gpt-6-luna', '2026-09-22', '2026-05-18', ['writing', 'value'], '面向高频、成本敏感任务的轻量模型。']
  ].map(([slug, name, id, input, output, sourceId, released, cutoff, taskIds, summary]) => createModel({
    slug, name, officialModelId: slug === 'gpt-6-sol' ? verifiedFactOn(id, sourceId) : verifiedFactAt(id, sourceId),
    vendorSlug: 'openai', family: 'GPT-6', familySlug: 'gpt-6', version: '6',
    releaseDate: slug === 'gpt-6-sol' ? unpublishedFactOn('GPT-6.1 Sol 官方模型页未提供可确认的发布日期。', sourceId) : verifiedFactAt(released, 'openai-changelog', 'date'),
    summary, positioning: verifiedFactAt(summary, sourceId), taskIds, type: '推理 / 多模态', detailLevel: slug === 'gpt-6-astra' ? 'featured' : 'standard',
    lifecycleStatus: 'stable', releaseChannel: 'stable',
    knowledgeCutoff: slug === 'gpt-6-sol' ? verifiedFactOn(cutoff, sourceId, 'date') : verifiedFactAt(cutoff, sourceId, 'date'),
    contextWindow: slug === 'gpt-6-sol' ? verifiedFactOn(1050000, sourceId, 'tokens') : verifiedFactAt(1050000, sourceId, 'tokens'),
    maxOutputTokens: slug === 'gpt-6-sol' ? verifiedFactOn(128000, sourceId, 'tokens') : verifiedFactAt(128000, sourceId, 'tokens'),
    inputModalities: verifiedFactAt(['text', 'image'], 'openai-model-catalog'), outputModalities: verifiedFactAt(['text'], 'openai-model-catalog'),
    reasoningModes: verifiedFactAt(['reasoning'], sourceId), reasoningEffortLevels: verifiedFactAt(slug === 'gpt-6-astra' ? ['low', 'medium', 'high', 'xhigh', 'max'] : ['none', 'low', 'medium', 'high', 'xhigh', 'max'], sourceId),
    features: {
      functionCalling: verifiedFactAt(true, sourceId), toolCalling: verifiedFactAt(true, sourceId),
      webSearch: verifiedFactAt(true, sourceId), fileSearch: verifiedFactAt(true, sourceId),
      computerUse: verifiedFactAt(true, sourceId), batchApi: verifiedFactAt(true, 'openai-pricing-current'),
      promptCaching: verifiedFactAt(true, 'openai-pricing-current')
    },
    apiAvailable: verifiedFactAt(true, sourceId), openWeights: verifiedFactAt(false, sourceId),
    pricing: {
      ...tokenPricingAt({
      input, output, sourceId: slug === 'gpt-6-sol' ? 'openai-pricing-gpt-6-1-sol' : 'openai-pricing-current', cachedInput: gpt6PricingTiers[slug].standard.shortContext[1],
      batchInput: gpt6PricingTiers[slug].batch.shortContext[0], batchOutput: gpt6PricingTiers[slug].batch.shortContext[3],
      threshold: 272000,
      longInput: gpt6PricingTiers[slug].standard.longContext[0], longCachedInput: gpt6PricingTiers[slug].standard.longContext[1], longOutput: gpt6PricingTiers[slug].standard.longContext[3],
      priorityInput: gpt6PricingTiers[slug].fast.shortContext[0], priorityOutput: gpt6PricingTiers[slug].fast.shortContext[3],
      processingTiers: serializeGpt6PricingTiers(gpt6PricingTiers[slug]), region: 'global'
      }),
      ...(slug === 'gpt-6-sol' ? { verifiedAt: '2026-10-09' } : {})
    },
    sourceIds: [sourceId, 'openai-model-catalog', 'openai-changelog', slug === 'gpt-6-sol' ? 'openai-pricing-gpt-6-1-sol' : 'openai-pricing-current'],
    lastVerifiedAt: slug === 'gpt-6-sol' ? '2026-10-09' : CURRENT_MODEL_REVIEW_DATE,
    nextReviewAt: slug === 'gpt-6-sol' ? '2026-10-16' : CURRENT_MODEL_NEXT_REVIEW_DATE
  })),

  ...[
    ['claude-opus-5-5', 'Claude Opus 5.5', 'claude-opus-5-5', ['reasoning', 'coding'], 'Anthropic 当前 Opus 旗舰模型，面向复杂工作与编程任务。'],
    ['claude-fable-5-1', 'Claude Fable 5.1', 'claude-fable-5-1', ['reasoning', 'writing'], 'Anthropic 当前 Fable 系列模型。'],
    ['claude-mythos-5-1', 'Claude Mythos 5.1', 'claude-mythos-5-1', ['reasoning', 'coding'], 'Anthropic 当前 Active 的 Mythos 模型。']
  ].map(([slug, name, id, taskIds, summary]) => createModel({
    slug, name, officialModelId: slug === 'claude-opus-5-5' ? verifiedFactOn(id, 'anthropic-opus-5-5-release') : verifiedFactOn(id, 'anthropic-deprecations'), vendorSlug: 'anthropic', family: 'Claude', familySlug: 'claude',
    version: name.replace('Claude ', ''), summary, taskIds, type: '通用 / 推理', detailLevel: slug === 'claude-opus-5-5' ? 'featured' : 'standard', lifecycleStatus: 'stable', releaseChannel: 'stable',
    releaseDate: slug === 'claude-opus-5-5'
      ? verifiedFactOn('2026-09-22', 'anthropic-opus-5-5-release', 'date')
      : unpublishedFactAt('官方当前模型状态页未提供该模型的发布日期。', 'anthropic-deprecations'),
    contextWindow: slug === 'claude-mythos-5-1' ? unpublishedFactOn('官方当前模型概览未列出该模型的上下文参数。', 'anthropic-deprecations') : verifiedFactOn(1000000, 'anthropic-models-overview-current', 'tokens'),
    maxOutputTokens: slug === 'claude-mythos-5-1' ? unpublishedFactOn('官方当前模型概览未列出该模型的最大输出参数。', 'anthropic-deprecations') : verifiedFactOn(128000, 'anthropic-models-overview-current', 'tokens'),
    knowledgeCutoff: slug === 'claude-mythos-5-1' ? unpublishedFactOn('官方当前模型概览未列出该模型的知识截止日期。', 'anthropic-deprecations') : verifiedFactOn('2026-06', 'anthropic-models-overview-current', 'month'),
    inputModalities: verifiedFactOn(['text', 'image'], slug === 'claude-mythos-5-1' ? 'anthropic-prompting-current' : 'anthropic-models-overview-current'), outputModalities: verifiedFactOn(['text'], slug === 'claude-mythos-5-1' ? 'anthropic-prompting-current' : 'anthropic-models-overview-current'),
    reasoningModes: slug === 'claude-mythos-5-1' ? unpublishedFactOn('官方当前模型概览未列出该模型的思考模式。', 'anthropic-deprecations') : verifiedFactOn(slug === 'claude-fable-5-1' || slug === 'claude-opus-5-5' ? ['adaptive thinking (always on)'] : ['adaptive thinking'], 'anthropic-models-overview-current'),
    apiAvailable: slug === 'claude-mythos-5-1'
      ? verifiedFactOn(true, 'anthropic-mythos-5-1', null, '仅经Anthropic验证的组织可申请API访问；不是面向所有账号的无门槛服务。')
      : verifiedFactOn(true, 'anthropic-deprecations'),
    features: { functionCalling: unpublishedFactAt('模型专属能力待从对应官方模型卡逐项核对。', 'anthropic-prompting-current'), toolCalling: unpublishedFactAt('模型专属能力待从对应官方模型卡逐项核对。', 'anthropic-prompting-current') },
    pricing: slug === 'claude-opus-5-5'
      ? { ...tokenPricing({ input: 4, output: 20, cachedInput: 0.2, sourceId: 'anthropic-opus-5-5-release' }), verifiedAt: '2026-10-09' }
      : emptyPricingAt('official-unpublished', '本次未从官方价格页核实该模型的价格。', 'anthropic-pricing'),
    sourceIds: slug === 'claude-opus-5-5'
      ? ['anthropic-opus-5-5-release', 'anthropic-deprecations', 'anthropic-prompting-current', 'anthropic-models-overview-current']
      : ['anthropic-deprecations', 'anthropic-prompting-current', ...(slug === 'claude-mythos-5-1' ? ['anthropic-mythos-5-1'] : ['anthropic-models-overview-current'])],
    lastVerifiedAt: '2026-10-09',
    nextReviewAt: '2026-10-16'
  })),

  ...[
    ['claude-sonnet-5-5', 'Claude Sonnet 5.5', 'claude-sonnet-5-5', '2026-09-28', 2, 10, 0.1, 'anthropic-sonnet-5-5-pricing-update', ['reasoning', 'coding', 'writing']],
    ['claude-haiku-5-5', 'Claude Haiku 5.5', 'claude-haiku-5-5', '2026-10-07', 0.1, 0.5, 0.01, 'anthropic-haiku-5-5-release', ['writing', 'value']]
  ].map(([slug, name, id, releaseDate, input, output, cachedInput, sourceId, taskIds]) => createModel({
    slug, name, officialModelId: verifiedFactOn(id, sourceId), vendorSlug: 'anthropic', family: 'Claude 5.5', familySlug: 'claude-5-5',
    version: '5.5', summary: `${name} 是 Anthropic 当前 Claude 5.5 系列模型，已在官方产品与 API 平台提供。`,
    taskIds, type: '通用 / 多模态', lifecycleStatus: 'stable', releaseChannel: 'stable',
    releaseDate: verifiedFactOn(releaseDate, sourceId, 'date'),
    contextWindow: verifiedFactOn(1000000, 'anthropic-models-overview-current', 'tokens'),
    maxOutputTokens: verifiedFactOn(128000, 'anthropic-models-overview-current', 'tokens'),
    knowledgeCutoff: verifiedFactOn('2026-06', 'anthropic-models-overview-current', 'month'),
    inputModalities: verifiedFactOn(['text', 'image'], 'anthropic-models-overview-current'), outputModalities: verifiedFactOn(['text'], 'anthropic-models-overview-current'),
    reasoningModes: verifiedFactOn(['adaptive thinking'], 'anthropic-models-overview-current'),
    apiAvailable: verifiedFactOn(true, sourceId), openWeights: verifiedFactOn(false, sourceId),
    features: { functionCalling: unpublishedFactOn('未在本次核查中确认模型专属工具能力。', sourceId), toolCalling: unpublishedFactOn('未在本次核查中确认模型专属工具能力。', sourceId) },
    pricing: {
      ...tokenPricing({ input, output, cachedInput, sourceId }),
      ...(slug === 'claude-haiku-5-5' ? { longContext: { threshold: 100000, input: 0.5, cachedInput: 0.05, output: 2.5 } } : {}),
      verifiedAt: '2026-10-09'
    },
    sourceIds: [sourceId, 'anthropic-models-overview-current'], lastVerifiedAt: '2026-10-09', nextReviewAt: '2026-10-16'
  })),

  createModel({
    slug: 'gemini-3-8-flash', name: 'Gemini 3.8 Flash', officialModelId: verifiedFactAt('gemini-3.8-flash', 'google-gemini-3-8-flash'),
    vendorSlug: 'google', family: 'Gemini', familySlug: 'gemini', version: '3.8', lifecycleStatus: 'stable', releaseChannel: 'stable',
    summary: 'Google 当前稳定版 Flash 模型，面向长程软件工程、智能体和复杂工作流。', taskIds: ['reasoning', 'coding', 'multimodal', 'value'], type: '通用 / 多模态',
    releaseDate: unpublishedFactAt('官方模型页未给出可确认的首次发布日期。', 'google-gemini-3-8-latest'),
    contextWindow: verifiedFactAt(1048576, 'google-gemini-3-8-flash', 'tokens'), maxOutputTokens: verifiedFactAt(65536, 'google-gemini-3-8-flash', 'tokens'),
    inputModalities: verifiedFactAt(['text', 'image', 'audio', 'video', 'pdf'], 'google-gemini-3-8-flash'), outputModalities: verifiedFactAt(['text'], 'google-gemini-3-8-flash'),
    reasoningModes: verifiedFactAt(['thinking'], 'google-gemini-3-8-flash'), apiAvailable: verifiedFactAt(true, 'google-gemini-3-8-flash'),
    pricing: emptyPricingAt('needs-review', '官方价格页含分层与限时价格；当前标准费率尚未按字段确认。', 'google-gemini-3-8-latest'),
    sourceIds: ['google-gemini-3-8-flash', 'google-gemini-3-8-latest', 'google-models'], lastVerifiedAt: CURRENT_MODEL_REVIEW_DATE, nextReviewAt: CURRENT_MODEL_NEXT_REVIEW_DATE
  }),

  createModel({
    slug: 'deepseek-v4-1-flash', name: 'DeepSeek V4.1 Flash', officialModelId: verifiedFactAt('deepseek-flash', 'deepseek-v4-1-flash-release'),
    vendorSlug: 'deepseek', family: 'DeepSeek V4.1', familySlug: 'deepseek-v4-1', version: '4.1 Flash', lifecycleStatus: 'stable', releaseChannel: 'stable',
    releaseDate: verifiedFactAt('2026-09-10', 'deepseek-v4-1-flash-release', 'date'),
    summary: 'DeepSeek 当前 API 主力 Flash 模型，官方发布资料确认原生视觉理解与多模态支持。', taskIds: ['reasoning', 'coding', 'chinese', 'multimodal', 'value'], type: '推理 / 原生多模态',
    inputModalities: verifiedFactAt(['text', 'image'], 'deepseek-v4-1-flash-release'), outputModalities: unpublishedFactAt('本次官方发布资料未单独说明输出模态。', 'deepseek-v4-1-flash-release'),
    parameterCount: verifiedFactAt(552000000000, 'deepseek-v4-1-flash-release', 'parameters'),
    activeParameterCount: unpublishedFactAt('官方资料分别给出输入与输出 active 参数规模，本库暂不折叠为单一数字。', 'deepseek-v4-1-flash-release'),
    contextWindow: unpublishedFactAt('API 参数限制尚未在本次官方资料中交叉核实。', 'deepseek-v4-1-flash-release'),
    maxOutputTokens: unpublishedFactAt('官方发布资料未公开最大输出 token 数。', 'deepseek-v4-1-flash-release'),
    apiAvailable: verifiedFactAt(true, 'deepseek-v4-1-flash-release'),
    features: { toolCalling: verifiedFactAt(true, 'deepseek-v4-1-flash-release'), promptCaching: verifiedFactAt(true, 'deepseek-v4-1-flash-release') },
    pricing: emptyPricingAt('needs-review', '官方价格采用高峰与非高峰分时费率，待结构化核对后再展示标准价格。', 'deepseek-v4-1-flash-release'),
    sourceIds: ['deepseek-v4-1-flash-release', 'deepseek-v4-pricing'], lastVerifiedAt: CURRENT_MODEL_REVIEW_DATE, nextReviewAt: CURRENT_MODEL_NEXT_REVIEW_DATE
  }),

  ...[
    ['qwen3-8-max', 'Qwen3.8 Max', 'qwen3.8-max', 'qwen3.8-max-0902', 'alibaba-qwen-3-8-max', 2400000000000, ['reasoning', 'coding', 'multimodal'], 12, 36, 1.5, 6, 18, '旗舰模型，面向编程、办公与专业任务。'],
    ['qwen3-8-flash', 'Qwen3.8 Flash', 'qwen3.8-flash', null, 'alibaba-qwen-3-8-flash', null, ['coding', 'multimodal', 'value'], 0.8, 2.7, 0.1, null, null, '快速多模态模型，适合长上下文、高并发与智能体工作流。']
  ].map(([slug, name, id, snapshotId, sourceId, parameters, taskIds, input, output, cachedInput, batchInput, batchOutput, summary]) => createModel({
    slug, name, officialModelId: verifiedFactAt(id, sourceId), snapshotId, snapshotIds: snapshotId ? [`${id}-2026-09-02`] : [],
    officialAliases: snapshotId ? [`${id}-2026-09-02`] : [], vendorSlug: 'alibaba-cloud', family: 'Qwen 3.8', familySlug: 'qwen-3-8', version: '3.8',
    summary, positioning: verifiedFactAt(summary, sourceId), taskIds, type: '通用 / 多模态', lifecycleStatus: 'stable', releaseChannel: 'stable',
    contextWindow: verifiedFactAt(1000000, sourceId, 'tokens'), maxOutputTokens: verifiedFactAt(131072, sourceId, 'tokens'),
    inputModalities: verifiedFactAt(['text', 'image', 'video'], sourceId), outputModalities: verifiedFactAt(['text'], sourceId),
    parameterCount: parameters ? verifiedFactAt(parameters, sourceId, 'parameters') : unpublishedFactAt('官方未在模型卡中公开参数规模。', sourceId),
    apiAvailable: verifiedFactAt(true, sourceId),
    features: { functionCalling: verifiedFactAt(true, sourceId), structuredOutput: verifiedFactAt(true, sourceId), webSearch: verifiedFactAt(true, sourceId), promptCaching: verifiedFactAt(true, sourceId), batchApi: batchInput === null ? verifiedFactAt(false, sourceId) : verifiedFactAt(true, sourceId), fineTuning: verifiedFactAt(false, sourceId) },
    pricing: tokenPricingAt({ input, output, cachedInput, currency: 'CNY', batchInput, batchOutput, sourceId, region: '华北2（北京）', note: '该价格为官方页面所列华北2（北京）地域调用原价；其他地域价格可能不同。' }),
    sourceIds: [sourceId, 'alibaba-qwen-text-list'], lastVerifiedAt: CURRENT_MODEL_REVIEW_DATE, nextReviewAt: CURRENT_MODEL_NEXT_REVIEW_DATE
  })),

  createModel({
    slug: 'muse-spark', name: 'Muse Spark 1.3', officialModelId: unpublishedFactOn('Meta 已开放 Muse Spark 的 Meta Model API 公开预览；官方产品页未公开可确认的 API model ID。', 'meta-muse-spark-1-3'),
    vendorSlug: 'meta', family: 'Muse', familySlug: 'muse', version: '1.3', lifecycleStatus: 'preview', releaseChannel: 'preview',
    releaseDate: verifiedFactOn('2026-09-02', 'meta-muse-spark-1-3-release', 'date'), summary: 'Meta 当前公开的原生多模态模型，面向长程智能体与编程工作流，并可在 Meta AI 网页产品使用。',
    taskIds: ['reasoning', 'coding', 'multimodal'], type: '推理 / 原生多模态',
    inputModalities: verifiedFactOn(['text', 'image', 'video', 'document'], 'meta-muse-spark-1-3'), outputModalities: unpublishedFactOn('Meta 官方产品页未逐项列出输出模态。', 'meta-muse-spark-1-3'),
    contextWindow: unpublishedFactOn('Meta 当前产品页未提供可核实的上下文 token 上限。', 'meta-muse-spark-1-3'),
    apiAvailable: verifiedFactOn(true, 'meta-muse-spark-1-3'),
    webAvailable: verifiedFactOn(true, 'meta-muse-spark-1-3'), openWeights: verifiedFactOn(false, 'meta-muse-spark-1-3'),
    features: { toolCalling: unpublishedFactOn('Meta 当前产品页未确认可通过 API 使用的工具调用能力。', 'meta-muse-spark-1-3'), computerUse: unpublishedFactOn('Meta 当前产品页未确认 Computer Use API 接入能力。', 'meta-muse-spark-1-3') },
    pricing: { ...emptyPricingAt('official-unpublished', 'Meta 官方产品页未公开标准 API 价格。', 'meta-muse-spark-1-3'), verifiedAt: '2026-10-09' },
    sourceIds: ['meta-muse-spark-1-3', 'meta-muse-spark-1-3-release', 'meta-muse-spark-1-1'], lastVerifiedAt: '2026-10-09', nextReviewAt: '2026-10-16'
  }),

  createModel({
    slug: 'mistral-large-4', name: 'Mistral Large 4', officialModelId: verifiedFactOn('mistral-large-4', 'mistral-large-4'),
    vendorSlug: 'mistral-ai', family: 'Mistral Large', familySlug: 'mistral-large', version: '4',
    lifecycleStatus: 'preview', releaseChannel: 'preview', releaseDate: verifiedFactOn('2026-10-06', 'mistral-large-4', 'date'),
    summary: 'Mistral 当前 Public Preview 的开放权重多模态通用模型。',
    positioning: verifiedFactOn('通用多模态模型，支持开放权重使用。', 'mistral-large-4'),
    taskIds: ['reasoning', 'coding', 'multimodal'], type: '通用 / 多模态', detailLevel: 'standard',
    contextWindow: verifiedFactOn(1000000, 'mistral-large-4', 'tokens'),
    parameterCount: verifiedFactOn(1050000000000, 'mistral-large-4', 'parameters'),
    activeParameterCount: verifiedFactOn(52000000000, 'mistral-large-4', 'parameters'),
    inputModalities: verifiedFactOn(['text', 'image'], 'mistral-large-4'),
    outputModalities: verifiedFactOn(['text'], 'mistral-large-4'),
    apiAvailable: verifiedFactOn(true, 'mistral-large-4'), openWeights: verifiedFactOn(true, 'mistral-large-4'),
    maxOutputTokens: unpublishedFactOn('官方模型页未在本次核查中公开最大输出 token 数。', 'mistral-large-4'),
    reasoningModes: unpublishedFactOn('官方模型页未在本次核查中说明 reasoning 模式。', 'mistral-large-4'),
    pricing: { ...emptyPricingAt('needs-review', '官方页面同时展示原价和促销价，标准价需复核；未将促销价写入标准价格。', 'mistral-large-4'), verifiedAt: '2026-10-09' },
    sourceIds: ['mistral-large-4'], lastVerifiedAt: '2026-10-09', nextReviewAt: '2026-10-16'
  }),

  createModel({
    slug: 'grok-4-7', name: 'Grok 4.7', officialModelId: verifiedFactAt('grok-4.7', 'xai-models'),
    vendorSlug: 'xai', family: 'Grok', familySlug: 'grok', version: '4.7', lifecycleStatus: 'stable', releaseChannel: 'stable',
    summary: 'xAI 当前旗舰模型，官方推荐用于代码及通用任务，支持 agent 工具调用与可配置推理。',
    taskIds: ['reasoning', 'coding', 'writing'], type: '推理 / 编程',
    knowledgeCutoff: verifiedFactAt('2026-05', 'xai-models', 'month'), contextWindow: verifiedFactAt(500000, 'xai-models', 'tokens'),
    maxOutputTokens: unpublishedFactAt('当前官方目录未列出最大输出 token 数。', 'xai-models'),
    inputModalities: verifiedFactAt(['text', 'image'], 'xai-models'), outputModalities: verifiedFactAt(['text'], 'xai-models'),
    reasoningModes: verifiedFactAt(['configurable reasoning'], 'xai-models'), apiAvailable: verifiedFactAt(true, 'xai-models'),
    pricing: tokenPricingAt({ input: 2, output: 6, sourceId: 'xai-models', region: 'global' }),
    sourceIds: ['xai-models', 'xai-release-notes'], lastVerifiedAt: CURRENT_MODEL_REVIEW_DATE, nextReviewAt: CURRENT_MODEL_NEXT_REVIEW_DATE
  }),

  ...[
    ['glm-5-3', 'GLM-5.3', 'glm-5.3', 'zhipu-glm-5-3', ['text'], ['reasoning', 'coding', 'chinese'], '通用长上下文推理与编程模型。'],
    ['glm-5-3-flash', 'GLM-5.3-Flash', 'glm-5.3-flash', 'zhipu-glm-5-3-flash', ['text', 'image', 'video', 'file'], ['reasoning', 'coding', 'chinese', 'multimodal', 'value'], 'GLM-5 系列原生多模态 Flash 模型。']
  ].map(([slug, name, id, sourceId, modalities, taskIds, summary]) => createModel({
    slug, name, officialModelId: verifiedFactAt(id, sourceId), officialAliases: slug.endsWith('flash') ? ['glm-5.3-flashx'] : [],
    vendorSlug: 'zhipu-ai', family: 'GLM 5.3', familySlug: 'glm-5-3', version: name.replace('GLM-', ''), lifecycleStatus: 'stable', releaseChannel: 'stable',
    summary, taskIds, type: slug.endsWith('flash') ? '多模态 / 编程' : '推理 / 编程',
    contextWindow: verifiedFactAt(1000000, sourceId, 'tokens'), maxOutputTokens: verifiedFactAt(128000, sourceId, 'tokens'),
    inputModalities: verifiedFactAt(modalities, sourceId), outputModalities: verifiedFactAt(['text'], sourceId),
    parameterCount: slug.endsWith('flash') ? verifiedFactAt(320000000000, sourceId, 'parameters') : unpublishedFactAt('官方文本模型页未在本次核查中确认参数规模。', sourceId),
    activeParameterCount: slug.endsWith('flash') ? verifiedFactAt(18000000000, sourceId, 'parameters') : unpublishedFactAt('官方文本模型页未在本次核查中确认激活参数规模。', sourceId),
    reasoningModes: verifiedFactAt(['thinking'], sourceId), reasoningEffortLevels: unpublishedFactAt('不同接口参数以模型文档为准；未在此处推断统一等级。', sourceId),
    apiAvailable: verifiedFactAt(true, sourceId),
    features: slug.endsWith('flash') ? { functionCalling: verifiedFactAt(true, sourceId), structuredOutput: verifiedFactAt(true, sourceId), promptCaching: verifiedFactAt(true, sourceId) } : {},
    pricing: emptyPricingAt('needs-review', '标准 API 价格尚未从官方价格页完成字段级核对。', sourceId),
    sourceIds: [sourceId, 'zhipu-model-overview'], lastVerifiedAt: CURRENT_MODEL_REVIEW_DATE, nextReviewAt: CURRENT_MODEL_NEXT_REVIEW_DATE
  }))
];

const supersededSlugs = new Set([
  'gpt-5-6-sol', 'gpt-5-6-terra', 'gpt-5-6-luna', 'claude-opus-4-8', 'gemini-3-6-flash',
  'deepseek-v4-flash', 'qwen3-7-max', 'qwen3-6-flash', 'grok-4-5', 'glm-5-2', 'glm-5v-turbo',
  'gpt-5-3-codex', 'claude-sonnet-5', 'claude-haiku-4-5'
]);
const restoredPro = existingModels.find(model => model.slug === 'deepseek-v4-pro');
Object.assign(restoredPro, {
  lifecycleStatus: 'stable', releaseChannel: 'stable',
  summary: 'DeepSeek当前继续提供服务的V4 Pro GA模型，面向长程推理与编程任务。',
  sourceIds: [...new Set([...restoredPro.sourceIds, 'deepseek-model-list'])],
  lastVerifiedAt: '2026-10-09', nextReviewAt: '2026-10-16'
});
restoredPro.sources = restoredPro.sourceIds.map(sourceId => modelSourceById.get(sourceId));
const currentModels = [...latestModels, ...existingModels.filter((model) => !supersededSlugs.has(model.slug))];

const reviewedModelSourceBySlug = {
  'gpt-5-3-codex': ['openai-gpt-5-3-codex', 'openai-model-catalog'],
  'gpt-oss-120b': ['openai-gpt-oss-120b', 'openai-model-catalog'],
  'gpt-oss-20b': ['openai-gpt-oss-20b', 'openai-model-catalog'],
  'claude-sonnet-5': ['anthropic-deprecations', 'anthropic-prompting-current'],
  'claude-haiku-4-5': ['anthropic-deprecations', 'anthropic-model-overview'],
  'gemini-3-1-pro-preview': ['google-models', 'google-gemini-3', 'google-changelog'],
  'gemini-3-5-flash-lite': ['google-gemini-3-5-flash-lite', 'google-models'],
  'qwen3-7-plus': ['alibaba-qwen-text-guide', 'alibaba-qwen-text-list'],
  'llama-4-scout': ['meta-llama-models', 'meta-llama-4-release'],
  'llama-4-maverick': ['meta-llama-models', 'meta-llama-4-release'],
  'grok-build-0-1': ['xai-grok-build', 'xai-pricing'],
  'mistral-medium-3-5': ['mistral-medium-3-5', 'mistral-model-overview', 'mistral-pricing'],
  'mistral-small-4': ['mistral-model-overview', 'mistral-pricing'],
  'mistral-large-3': ['mistral-model-overview', 'mistral-pricing'],
  'ministral-3-14b': ['mistral-model-overview', 'mistral-pricing'],
  'ministral-3-8b': ['mistral-model-overview', 'mistral-pricing'],
  'ministral-3-3b': ['mistral-model-overview', 'mistral-pricing'],
  'codestral-25-08': ['mistral-codestral-25-08', 'mistral-pricing'],
  'kimi-k3': ['moonshot-kimi-k3-current']
};

for (const [slug, reviewSourceIds] of Object.entries(reviewedModelSourceBySlug)) {
  const model = currentModels.find((item) => item.slug === slug);
  if (!model) continue;
  model.lastVerifiedAt = CURRENT_MODEL_REVIEW_DATE;
  model.nextReviewAt = CURRENT_MODEL_NEXT_REVIEW_DATE;
  model.reviewSourceIds = reviewSourceIds;
  model.sourceIds = [...new Set([...model.sourceIds, ...reviewSourceIds])];
}

// 当次逐字段复核，不把模型级复核日期自动传播到未确认字段。
function applyFieldReview(slug, fields, sourceIds) {
  const model = currentModels.find(item => item.slug === slug);
  const previousReviewSources = model.lastVerifiedAt === '2026-10-09' ? model.reviewSourceIds || [] : [];
  Object.assign(model, fields);
  const currentFieldSources = Object.values(model).filter(fact => isFact(fact)
    && fact.verifiedAt === '2026-10-09' && fact.sourceId).map(fact => fact.sourceId);
  model.sourceIds = [...new Set([...model.sourceIds, ...sourceIds, ...currentFieldSources])];
  model.reviewSourceIds = [...new Set([...previousReviewSources, ...sourceIds, ...currentFieldSources])];
  model.lastVerifiedAt = '2026-10-09';
  model.nextReviewAt = '2026-10-16';
  model.sources = model.sourceIds.map(id => modelSourceById.get(id)).filter(Boolean);
}

for (const [slug, sourceId, released, cutoff] of [
  ['gpt-6-astra', 'openai-gpt-6-astra', '2026-09-03', '2026-04-30'],
  ['gpt-6-sol', 'openai-gpt-6-1-sol', '2026-09-29', '2026-04-30'],
  ['gpt-6-luna', 'openai-gpt-6-luna', '2026-09-22', '2026-05-18']
]) {
  const model = currentModels.find(item => item.slug === slug);
  applyFieldReview(slug, {
    officialModelId: verifiedFactOn(slug === 'gpt-6-sol' ? 'gpt-6.1-sol' : slug, sourceId),
    releaseDate: verifiedFactOn(released, 'openai-changelog', 'date'),
    contextWindow: verifiedFactOn(1050000, sourceId, 'tokens'),
    maxOutputTokens: verifiedFactOn(128000, sourceId, 'tokens'),
    knowledgeCutoff: verifiedFactOn(cutoff, sourceId, 'date'),
    inputModalities: verifiedFactOn(['text', 'image'], sourceId),
    outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningEffortLevels: verifiedFactOn(slug === 'gpt-6-luna'
      ? ['none', 'low', 'medium', 'high', 'xhigh', 'max']
      : ['low', 'medium', 'high', 'xhigh', 'max'], sourceId),
    ...Object.fromEntries(['functionCalling', 'toolCalling', 'structuredOutput', 'webSearch', 'fileSearch',
      'computerUse', 'codeExecution', 'batchApi', 'promptCaching'].map(key => [key,
      verifiedFactOn(true, sourceId, null, key === 'toolCalling'
        ? '工具能力通过Responses API提供；Luna的Chat Completions函数调用仅在effort=none时支持。'
        : '官方模型卡确认支持；具体接入条件以该模型端点说明为准。')])),
    fineTuning: verifiedFactOn(false, sourceId),
    apiAvailable: verifiedFactOn(true, sourceId),
    pricing: { ...model.pricing, verifiedAt: '2026-10-09', sourceId: 'openai-pricing-current',
      verificationMethod: 'cross-checked',
      note: 'USD/1M tokens，全球处理Standard费率；超过272K输入，整次请求按长上下文计价。地区驻留端点另加10%，受地区与账号资格限制。Fast不等于Ultrafast。' }
  }, [sourceId, 'openai-changelog', 'openai-pricing-current']);
}

for (const [slug, total, active] of [
  ['gpt-oss-120b', 117000000000, 5100000000], ['gpt-oss-20b', 21000000000, 3600000000]
]) {
  const sourceId = `openai-${slug}`;
  applyFieldReview(slug, {
    officialModelId: verifiedFactOn(slug, sourceId, null, '官方开放权重模型标识；不据此确认OpenAI托管API可调用。'),
    contextWindow: verifiedFactOn(131072, sourceId, 'tokens'), maxOutputTokens: verifiedFactOn(131072, sourceId, 'tokens'),
    knowledgeCutoff: verifiedFactOn('2024-06-01', sourceId, 'date'),
    inputModalities: verifiedFactOn(['text'], sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningEffortLevels: verifiedFactOn(['low', 'medium', 'high'], sourceId),
    parameterCount: verifiedFactOn(total, sourceId, 'parameters'), activeParameterCount: verifiedFactOn(active, sourceId, 'parameters'),
    openWeights: verifiedFactOn(true, sourceId), license: verifiedFactOn('Apache-2.0', sourceId),
    ...Object.fromEntries(['functionCalling', 'toolCalling', 'structuredOutput', 'webSearch', 'codeExecution', 'fineTuning']
      .map(key => [key, verifiedFactOn(true, sourceId, null, '开放权重模型的原生能力，需部署方提供相应工具或执行环境。')])),
    ...Object.fromEntries(['fileSearch', 'computerUse', 'batchApi', 'promptCaching', 'apiAvailable']
      .map(key => [key, reviewFactOn('官方模型页未确认统一托管服务支持；不把通用端点导航视为该模型能力。', sourceId)])),
    localDeployment: verifiedFactOn(slug === 'gpt-oss-120b' ? '官方模型页说明可在单张H100 GPU运行。' : '官方提供本地或专用部署权重；本页未给出统一最低硬件要求。', sourceId)
  }, [sourceId]);
}

for (const [slug, released, input, cachedInput, output, write5m, write1h, alwaysOn, defaultEffort] of [
  ['claude-fable-5-1', '2026-09-01', 10, 0.25, 50, 12.5, 20, true, 'high'],
  ['claude-mythos-5-1', '2026-09-01', 10, 0.25, 50, 12.5, 20, true, 'high'],
  ['claude-opus-5-5', '2026-09-22', 4, 0.2, 20, 5, 8, true, 'medium'],
  ['claude-sonnet-5-5', '2026-09-28', 2, 0.1, 10, 2.5, 4, false, 'high'],
  ['claude-haiku-5-5', '2026-10-07', 0.1, 0.01, 0.5, 0.125, 0.2, false, 'medium']
]) {
  const sourceId = `anthropic-${slug.replace('claude-', '')}`;
  const haiku = slug === 'claude-haiku-5-5';
  const pricing = tokenPricingOn({ input, cachedInput, output, sourceId: 'anthropic-pricing',
    batchInput: input / 2, batchOutput: output / 2,
    cacheWrites: { fiveMinutes: write5m, oneHour: write1h },
    ...(haiku ? { threshold: 100000, longInput: 0.5, longCachedInput: 0.05, longOutput: 2.5,
      displayQualifier: '≤100K输入' } : {}),
    ...(slug === 'claude-opus-5-5' ? { priorityInput: 8, priorityOutput: 40 } : {}),
    note: 'Claude API美元单价；缓存写入按5分钟/1小时分档。Batch为官方逐型号表列出的输入输出费率，地区驻留等附加费用不包含在内。' });
  if (haiku) Object.assign(pricing.longContext, { batchInput: 0.25, batchOutput: 1.25,
    cacheWriteFiveMinutes: 0.625, cacheWriteOneHour: 1 });
  applyFieldReview(slug, {
    officialModelId: verifiedFactOn(slug, sourceId), releaseDate: verifiedFactOn(released, sourceId, 'date'),
    contextWindow: verifiedFactOn(1000000, sourceId, 'tokens', '官方标称1M。'),
    maxOutputTokens: verifiedFactOn(128000, sourceId, 'tokens', '官方标称128K。'),
    knowledgeCutoff: verifiedFactOn('2026-06', sourceId, 'month'),
    inputModalities: verifiedFactOn(['text', 'image'], sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningModes: verifiedFactOn([alwaysOn ? 'adaptive thinking (always on)' : 'adaptive thinking'], sourceId, null, `默认effort=${defaultEffort}；不把默认值当全部支持等级。`),
    reasoningEffortLevels: reviewFactOn('专属概览仅列默认effort；完整等级需要对应API指南另行确认。', sourceId),
    apiAvailable: verifiedFactOn(true, sourceId, null, slug === 'claude-mythos-5-1' ? '仅Anthropic验证组织可申请访问。' : 'Claude API及模型卡列出的合作平台。'),
    batchApi: verifiedFactOn(true, 'anthropic-pricing'), promptCaching: verifiedFactOn(true, 'anthropic-pricing'), pricing
  }, [sourceId, 'anthropic-pricing']);
}

for (const [slug, id, modalities, input, cachedInput, output, offInput, offCache, offOutput] of [
  ['deepseek-v4-pro', 'deepseek-v4-pro', ['text'], 1.32, 0.044, 3.96, 0.66, 0.022, 1.98],
  ['deepseek-v4-1-flash', 'deepseek-flash', ['text', 'image'], 0.3, 0.006, 1.2, 0.15, 0.003, 0.6]
]) {
  const sourceId = 'deepseek-model-list';
  const offPeak = { ...tokenPricingOn({ input: offInput, cachedInput: offCache, output: offOutput,
    sourceId: 'deepseek-v4-pricing' }), id: 'off-peak', label: '非高峰价格',
    condition: 'UTC工作日高峰时段以外，包括周末和中国法定节假日。' };
  applyFieldReview(slug, {
    officialModelId: verifiedFactOn(id, sourceId),
    contextWindow: verifiedFactOn(1048576, sourceId, 'tokens', '官方Lists Models文档示例；未执行账户API请求。'),
    maxOutputTokens: verifiedFactOn(393216, sourceId, 'tokens', '官方允许的最大输出，不是请求的默认输出上限。'),
    inputModalities: verifiedFactOn(modalities, sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningModes: verifiedFactOn(['thinking', 'non-thinking'], 'deepseek-v4-pricing', null, '默认thinking。'),
    reasoningEffortLevels: verifiedFactOn(['low', 'high', 'max'], sourceId, null, 'thinking开启时默认high；none切换关闭，不列为开启等级。'),
    functionCalling: verifiedFactOn(true, 'deepseek-v4-pricing'), toolCalling: verifiedFactOn(true, 'deepseek-v4-pricing'),
    structuredOutput: verifiedFactOn(true, 'deepseek-v4-pricing', null, '官方JSON Output，未据此声明任意schema严格约束。'),
    promptCaching: verifiedFactOn(true, 'deepseek-v4-pricing'), apiAvailable: verifiedFactOn(true, sourceId),
    batchApi: reviewFactOn('本次模型/价格文档未确认独立Batch费率。', 'deepseek-v4-pricing'),
    pricing: tokenPricingOn({ input, cachedInput, output, sourceId: 'deepseek-v4-pricing', displayQualifier: '高峰时段',
      variants: [offPeak], note: 'USD/1M tokens。高峰：UTC周一至周五01:00–04:00、06:00–10:00，中国法定节假日除外；其余为非高峰。缓存命中和输出同样分时计价。' }),
    ...(slug === 'deepseek-v4-pro' ? { version: 'DeepSeek-V4-Pro-0813',
      versionRelations: ['DeepSeek-V4-Pro-0813为官方展示版本；不是公开可调用snapshot ID。'],
      releaseDate: verifiedFactOn('2026-08-13', 'deepseek-changelog', 'date', '当前GA版本；2026-04-24为早期预览版。') } : {})
  }, [sourceId, 'deepseek-v4-pricing', 'deepseek-changelog']);
}

for (const [slug, id, sourceId, efforts, released] of [
  ['gemini-3-8-flash', 'gemini-3.8-flash', 'google-gemini-3-8-flash', ['low', 'medium', 'high'], '2026-09-02'],
  ['gemini-3-1-pro-preview', 'gemini-3.1-pro-preview', 'google-gemini-3-1-pro-preview', ['low', 'medium', 'high'], '2026-02-19'],
  ['gemini-3-5-flash-lite', 'gemini-3.5-flash-lite', 'google-gemini-3-5-flash-lite', ['minimal', 'low', 'medium', 'high'], '2026-07-21']
]) {
  const flash = slug === 'gemini-3-8-flash';
  const lite = slug === 'gemini-3-5-flash-lite';
  let pricing;
  if (flash) {
    const regular = { ...tokenPricingOn({ input: 1.5, cachedInput: 0.15, output: 7.5,
      batchInput: 0.75, batchOutput: 3.75, priorityInput: 2.7, priorityOutput: 13.5, sourceId: 'google-pricing' }),
      id: 'regular-2027', label: '2027年常规价格（未来生效）', effectiveFrom: '2027-01-01', condition: '不是当前入门费率。' };
    pricing = { ...tokenPricingOn({ input: 0.75, cachedInput: 0.075, output: 3.75, batchInput: 0.375,
      batchOutput: 1.875, priorityInput: 1.35, priorityOutput: 6.75, sourceId: 'google-pricing',
      displayQualifier: '入门价至2026-12-31', variants: [regular],
      note: 'Gemini Developer API美元费率；输出包含thinking tokens。缓存存储另计费，地区Vertex价格不在此表。' }),
      effectiveUntil: '2026-12-31' };
  } else if (lite) {
    pricing = tokenPricingOn({ input: 0.3, cachedInput: 0.03, output: 2.5, batchInput: 0.15, batchOutput: 1.25,
      priorityInput: 0.54, priorityOutput: 4.5, sourceId: 'google-pricing',
      note: 'Batch/Flex缓存单价0.02，Priority缓存0.05；存储另计1 USD/1M tokens/小时，不计入token输入单价。' });
  } else {
    pricing = tokenPricingOn({ input: 2, cachedInput: 0.2, output: 12, batchInput: 1, batchOutput: 6,
      threshold: 200000, longInput: 4, longCachedInput: 0.4, longOutput: 18,
      priorityInput: 3.6, priorityOutput: 21.6, sourceId: 'google-pricing', displayQualifier: '≤200K输入',
      note: 'Gemini Developer API美元费率；Batch长上下文输入2/输出9/缓存0.4，Priority长上下文输入7.2/输出32.4/缓存0.72；缓存存储另外计费。' });
  }
  applyFieldReview(slug, { officialModelId: verifiedFactOn(id, sourceId),
    releaseDate: verifiedFactOn(released, 'google-changelog', 'date'),
    contextWindow: verifiedFactOn(1048576, sourceId, 'tokens'), maxOutputTokens: verifiedFactOn(65536, sourceId, 'tokens'),
    inputModalities: verifiedFactOn(['text', 'image', 'video', 'audio', 'pdf'], sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningModes: verifiedFactOn(['thinking'], sourceId), reasoningEffortLevels: verifiedFactOn(efforts, 'google-thinking'),
    ...Object.fromEntries(['functionCalling', 'toolCalling', 'structuredOutput', 'webSearch', 'fileSearch', 'codeExecution', 'batchApi', 'promptCaching']
      .map(key => [key, verifiedFactOn(true, sourceId, null, key === 'fileSearch' && !flash && !lite ? '官方标注仅AI Studio支持。' : null)])),
    computerUse: flash || lite ? verifiedFactOn(true, sourceId, null, 'Preview能力。') : reviewFactOn('当前专属模型卡未确认Computer Use支持。', sourceId),
    apiAvailable: verifiedFactOn(true, sourceId), pricing
  }, [sourceId, 'google-thinking', 'google-pricing', 'google-changelog']);
}

for (const [slug, id, sourceId, released, input, cachedInput, output] of [
  ['mistral-medium-3-5', 'mistral-medium-3-5', 'mistral-medium-3-5', '2026-04-28', 1.5, 0.15, 7.5],
  ['mistral-small-4', 'mistral-small-2603', 'mistral-small-4', '2026-03-16', 0.15, 0.015, 0.6],
  ['mistral-large-3', 'mistral-large-2512', 'mistral-large-3', '2025-12-02', 0.5, 0.05, 1.5],
  ['ministral-3-14b', 'ministral-14b-2512', 'mistral-ministral-3-14b', '2025-12-02', 0.2, 0.02, 0.2],
  ['ministral-3-8b', 'ministral-8b-2512', 'mistral-ministral-3-8b', '2025-12-02', 0.15, 0.015, 0.15],
  ['ministral-3-3b', 'ministral-3b-2512', 'mistral-ministral-3-3b', '2025-12-02', 0.1, 0.01, 0.1],
  ['codestral-25-08', 'codestral-2508', 'mistral-codestral-25-08', '2025-07-30', 0.3, 0.03, 0.9]
]) {
  applyFieldReview(slug, { officialModelId: verifiedFactOn(id, sourceId),
    releaseDate: verifiedFactOn(released, sourceId, 'date'),
    contextWindow: verifiedFactOn(slug.startsWith('codestral') ? 128000 : 256000, sourceId, 'tokens', '官方卡标示128K/256K，未按二进制改写。'),
    functionCalling: verifiedFactOn(true, sourceId), toolCalling: verifiedFactOn(true, sourceId),
    structuredOutput: verifiedFactOn(true, sourceId), batchApi: verifiedFactOn(true, sourceId),
    apiAvailable: verifiedFactOn(true, sourceId),
    maxOutputTokens: reviewFactOn('专属卡本次未确认最大输出，不从上下文推算。', sourceId),
    promptCaching: verifiedFactOn(true, 'mistral-pricing'),
    pricing: tokenPricingOn({ input, cachedInput, output, sourceId: 'mistral-pricing', note: 'API Standard USD价与专属卡交叉核对；未逐型号确认Batch/地区精确单价。' }),
    ...(slug === 'mistral-medium-3-5' ? { parameterCount: verifiedFactOn(128000000000, 'mistral-selection-guide', 'parameters'),
      activeParameterCount: verifiedFactOn(128000000000, 'mistral-selection-guide', 'parameters') } : {}),
    ...(slug === 'mistral-small-4' ? { parameterCount: verifiedFactOn(119000000000, sourceId, 'parameters'),
      activeParameterCount: verifiedFactOn(6500000000, sourceId, 'parameters') } : {}),
    ...(slug === 'mistral-large-3' ? { parameterCount: verifiedFactOn(675000000000, sourceId, 'parameters'),
      activeParameterCount: verifiedFactOn(41000000000, sourceId, 'parameters') } : {}),
    ...(slug.startsWith('ministral') ? { activeParameterCount: reviewFactOn('未单独列出激活参数；不直接复制总参数。', sourceId) } : {}),
    ...(slug.startsWith('codestral') ? {
      openWeights: reviewFactOn('Premier卡未确认可公开下载的权重。', sourceId),
      license: reviewFactOn('本次专属卡未确认许可证。', sourceId),
      localDeployment: reviewFactOn('本次专属卡未确认本地/VPC部署要求。', sourceId)
    } : { openWeights: verifiedFactOn(true, sourceId),
      license: verifiedFactOn(slug === 'mistral-medium-3-5' ? 'Modified MIT' : 'Apache-2.0', sourceId) })
  }, [sourceId, 'mistral-pricing', ...(slug === 'mistral-medium-3-5' ? ['mistral-selection-guide'] : [])]);
}
for (const [slug, id, sourceId, input, cachedInput, output, longInput, longCache, longOutput] of [
  ['grok-4-7', 'grok-4.7', 'xai-grok-4-7', 2, 0.5, 6, 4, 1, 12],
  ['grok-build-0-1', 'grok-build-0.1', 'xai-grok-build', 1, 0.2, 2, 2, 0.4, 4]
]) {
  applyFieldReview(slug, { officialModelId: verifiedFactOn(id, sourceId), apiAvailable: verifiedFactOn(true, sourceId),
    inputModalities: verifiedFactOn(['text', 'image'], sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    contextWindow: verifiedFactOn(slug === 'grok-4-7' ? 500000 : 256000, sourceId, 'tokens'),
    batchApi: verifiedFactOn(false, sourceId), functionCalling: verifiedFactOn(true, sourceId),
    toolCalling: verifiedFactOn(true, sourceId), structuredOutput: verifiedFactOn(true, sourceId),
    promptCaching: verifiedFactOn(true, sourceId), reasoningModes: verifiedFactOn(['reasoning'], sourceId),
    ...(slug === 'grok-4-7' ? { reasoningEffortLevels: verifiedFactOn(['low', 'medium', 'high', 'xhigh'], sourceId, null, '默认high。') }
      : { officialAliases: ['grok-code-fast-1', 'grok-code-fast', 'grok-code-fast-1-0825'] }),
    maxOutputTokens: reviewFactOn('当次专属模型卡未确认最大输出token值。', sourceId),
    ...(slug === 'grok-build-0-1' ? { regions: verifiedFactOn(['us-east-1', 'us-west-2'], sourceId, null,
      '专属模型卡列出的推理集群，不代表可调用专用US regional endpoint；当前US端点型号表未列入Build。') } : {}),
    pricing: tokenPricingOn({ input, cachedInput, output, threshold: 200000, longInput, longCachedInput: longCache, longOutput,
      sourceId: 'xai-pricing', displayQualifier: '全球端点 · 短上下文',
      note: `价格页≥200K对整请求按长上下文价，模型卡用>200K：恰好200K边界待复核；${slug === 'grok-4-7'
        ? '本型号支持专用US端点，另加10%，未混入全球标准价。'
        : '当前专用US端点型号表未列入Build，不套用US端点附加价。'}` })
  }, [sourceId, 'xai-pricing']);
}
applyFieldReview('mistral-large-4', {
  summary: 'Mistral 当前 Public Preview 多模态通用模型；官方声明开放权重即将发布。',
  positioning: verifiedFactOn('Public Preview通用多模态模型；开放权重coming soon。', 'mistral-changelog'),
  openWeights: verifiedFactOn(false, 'mistral-changelog', null, 'Open weights are coming soon：截至本次核查尚未发布。'),
  license: reviewFactOn('权重尚未发布，许可证细节待复核。', 'mistral-changelog'),
  localDeployment: reviewFactOn('权重尚未发布，不声明已可本地部署。', 'mistral-changelog'),
  maxOutputTokens: reviewFactOn('本次卡未确认最大输出。', 'mistral-large-4'),
  reasoningModes: reviewFactOn('本次卡未确认独立推理模式。', 'mistral-large-4'),
  functionCalling: verifiedFactOn(true, 'mistral-large-4'), toolCalling: verifiedFactOn(true, 'mistral-large-4'),
  structuredOutput: verifiedFactOn(true, 'mistral-large-4'), batchApi: verifiedFactOn(true, 'mistral-large-4'),
  pricing: tokenPricingOn({ input: 1.36, cachedInput: 0.14, output: 4.18, sourceId: 'mistral-large-4',
    displayQualifier: '标准原价 · 另有两周启动优惠',
    variants: [{ ...tokenPricingOn({ input: 0.68, cachedInput: 0.07, output: 2.09, sourceId: 'mistral-large-4' }),
      id: 'launch-sale', label: '启动促销（非永久标准价）', condition: '2026-10-06发布后2周50%优惠；官方未给出精确截止时刻。', effectiveUntil: null }],
    note: '原价和限时Sale分别取自专属卡；Batch支持不等于已核实Batch单价，未推算优惠或缓存Batch价格。' })
}, ['mistral-large-4', 'mistral-changelog']);
const museRecord = currentModels.find(model => model.slug === 'muse-spark');
applyFieldReview('muse-spark', {
  summary: 'Muse Spark 1.3目录记录保留；本次官方正文读取受限，版本能力与可用性待人工复核。',
  classificationStatus: 'needs-review', type: '待复核', taskIds: [],
  lifecycleStatus: 'needs-review', releaseChannel: 'needs-review',
  positioning: reviewFactOn('本次无法确认1.3当前版本定位。', 'meta-muse-spark-1-3'),
  ...Object.fromEntries(Object.keys(museRecord).filter(key => isFact(museRecord[key])
      && 'value' in museRecord[key])
    .map(key => [key, reviewFactOn('未成功读取当前1.3官方正文；不从1.1推断该字段。', 'meta-muse-spark-1-3')])),
  pricing: { ...emptyPricing('needs-review', '本次未成功读取1.3官方API价格正文。', 'meta-muse-spark-1-3'), verifiedAt: '2026-10-09' }
}, ['meta-muse-spark-1-3', 'meta-muse-spark-1-3-release']);
currentModels.find(model => model.slug === 'muse-spark').releaseDate = reviewFactOn('未成功读取当前1.3官方发布正文，不能确认历史登记的9月2日。', 'meta-muse-spark-1-3-release');

const archivedModels = [
  ['gpt-4o', 'GPT-4o', 'gpt-5-6-sol', '官方目录已列为旧模型或弃用模型。', ['openai-deprecations', 'openai-model-catalog']],
  ['claude-sonnet-4', 'Claude Sonnet 4', 'claude-sonnet-5', '官方已退役的上一代 Sonnet。', ['anthropic-deprecations']],
  ['deepseek-chat', 'DeepSeek Chat（兼容 alias）', 'deepseek-v4-1-flash', '兼容 alias 不作为独立模型条目。', ['deepseek-changelog']],
  ['gemini-3-5-flash', 'Gemini 3.5 Flash', 'gemini-3-8-flash', '同定位 Flash 产品线已有更新的稳定版本。', ['google-latest-models']],
  ['gemini-3-1-flash-lite', 'Gemini 3.1 Flash-Lite', 'gemini-3-5-flash-lite', '同定位 Flash-Lite 产品线已有更新的稳定版本。', ['google-latest-models']],
  ['qwen3-5-omni-plus', 'Qwen3.5 Omni Plus', 'qwen3-8-max', '主目录只保留当前最新 Qwen 产品线。', ['alibaba-models']],
  ['grok-4-3', 'Grok 4.3', 'grok-4-7', '同定位 Grok 产品线已有更新的当前模型。', ['xai-models', 'xai-pricing']],
  ['codestral-25-01', 'Codestral 25.01', 'codestral-25-08', 'Mistral 官方已将 25.01 列入 Legacy/Deprecated。', ['mistral-model-overview']],
  ['kimi-k2-5', 'Kimi K2.5', null, 'Kimi K3 已成为官方最新产品，旧代不进入主目录。', ['moonshot-kimi-k3', 'moonshot-kimi-k2-5']],
  ['kimi-k2-instruct', 'Kimi K2 Instruct', null, 'Kimi K3 已成为官方最新产品，旧代不进入主目录。', ['moonshot-kimi-k3', 'moonshot-kimi-k2']],
  ['glm-5-turbo', 'GLM-5-Turbo', 'glm-5-3', '同定位 GLM 产品线已有更新的当前旗舰。', ['zhipu-glm-5-2', 'zhipu-model-overview']],
  ['gpt-5-6-sol', 'GPT-5.6 Sol', 'gpt-6-sol', 'OpenAI 当前官方推荐系列已更新为 GPT-6。', ['openai-model-catalog', 'openai-deprecations']],
  ['gpt-5-6-terra', 'GPT-5.6 Terra', 'gpt-6-sol', 'OpenAI 当前官方推荐系列已更新为 GPT-6。', ['openai-model-catalog', 'openai-deprecations']],
  ['gpt-5-6-luna', 'GPT-5.6 Luna', 'gpt-6-luna', 'OpenAI 当前官方推荐系列已更新为 GPT-6。', ['openai-model-catalog', 'openai-deprecations']],
  ['claude-opus-4-8', 'Claude Opus 4.8', 'claude-opus-5-5', 'Anthropic 当前 Active 的 Opus 最新版本 API ID 为 claude-opus-5。', ['anthropic-deprecations']],
  ['gemini-3-6-flash', 'Gemini 3.6 Flash', 'gemini-3-8-flash', 'Google 官方标记为 previous-generation Flash。', ['google-models']],
  ['deepseek-v4-flash', 'DeepSeek V4 Flash', 'deepseek-v4-1-flash', '官方已将 V4 Flash 标记为 retired 并路由至 V4.1 Flash。', ['deepseek-v4-1-flash-release']],
  ['qwen3-7-max', 'Qwen3.7 Max', 'qwen3-8-max', '官方文本模型列表中已有较新 Qwen3.8 Max。', ['alibaba-qwen-text-list']],
  ['qwen3-6-flash', 'Qwen3.6 Flash', 'qwen3-8-flash', '官方文本模型列表中已有较新 Qwen3.8 Flash。', ['alibaba-qwen-text-list']],
  ['grok-4-5', 'Grok 4.5', 'grok-4-7', 'xAI 官方当前模型目录推荐 Grok 4.7。', ['xai-models']],
  ['glm-5-2', 'GLM-5.2', 'glm-5-3', '智谱当前 GLM 5 系列模型已更新至 5.3。', ['zhipu-model-overview', 'zhipu-glm-5-3']],
  ['glm-5v-turbo', 'GLM-5V-Turbo', 'glm-5-3-flash', '智谱当前原生多模态 GLM 模型已更新至 5.3 Flash。', ['zhipu-model-overview', 'zhipu-glm-5-3-flash']]
].map(([slug, name, replacementModelSlug, exclusionReason, sourceIds]) => ({
  slug,
  name,
  replacementModelSlug,
  exclusionReason,
  sourceIds,
  wasPublished: ['gpt-5-6-sol', 'gpt-5-6-terra', 'gpt-5-6-luna', 'claude-opus-4-8', 'gemini-3-6-flash', 'deepseek-v4-pro', 'deepseek-v4-flash', 'qwen3-7-max', 'qwen3-6-flash', 'grok-4-5', 'glm-5-2', 'glm-5v-turbo'].includes(slug)
}));

const lifecycleArchives = [
  {
    slug: 'gpt-5-3-codex', lifecycleStatus: 'deprecated', catalogStatus: 'deprecated',
    replacementModelSlug: 'gpt-6-sol',
    deprecationDate: verifiedFactOn('2026-10-01', 'openai-deprecations', 'date'),
    shutdownDate: verifiedFactOn('2027-04-01', 'openai-deprecations', 'date'),
    officialReplacementModelId: verifiedFactOn('gpt-6-sol', 'openai-deprecations'),
    deprecationSourceId: 'openai-deprecations',
    exclusionReason: '官方于2026-10-01弃用，计划2027-04-01关闭；推荐官方ID为gpt-6-sol，本站阅读目标是当前Sol产品线gpt-6.1-sol，两者不是同一API ID或alias。',
    reviewSourceIds: ['openai-deprecations']
  },
  ...[
    ['claude-sonnet-5', 'claude-sonnet-5-5', 'anthropic-sonnet-5-overview'],
    ['claude-haiku-4-5', 'claude-haiku-5-5', 'anthropic-haiku-4-5-overview']
  ].map(([slug, replacementModelSlug, sourceId]) => ({
    slug, lifecycleStatus: 'stable', catalogStatus: 'legacy', replacementModelSlug,
    apiAvailable: verifiedFactOn(true, sourceId, null, 'Active (legacy)：官方仍提供API，但已不属于当前推荐版本。'),
    exclusionReason: '官方当前标记为Active (Legacy)，仍可用但已为上一代；按官方迁移建议移出当前推荐目录，不宣称已关闭。',
    reviewSourceIds: [sourceId]
  }))
].map(update => {
  const original = existingModels.find(model => model.slug === update.slug);
  const sourceIds = [...new Set([...original.sourceIds, ...update.reviewSourceIds])];
  return {
    ...original, ...update, sourceIds, sources: sourceIds.map(id => modelSourceById.get(id)).filter(Boolean),
    wasPublished: true, publishedEvidence: { status: 200, verifiedAt: '2026-10-09',
      url: `https://aixiaolvtools.com/ai-models/${update.slug}`, note: '生产GET返回200、模型标题与自指canonical，未跟随跳转。' },
    lastVerifiedAt: '2026-10-09', nextReviewAt: '2026-10-16'
  };
});

for (const [slug, sourceId, officialId, input, cachedInput, output, cacheCreate, cacheRead, international, batchInput, batchOutput] of [
  ['qwen3-8-max', 'alibaba-qwen-3-8-max', 'qwen3.8-max', 12, 1.5, 36, 15, 1, [14.988, 1.874, 44.965, 18.736, 1.274], 6, 18],
  ['qwen3-8-flash', 'alibaba-qwen-3-8-flash', 'qwen3.8-flash', 0.8, 0.1, 2.7, 1.25, 0.1, [1.094, 0.117, 3.427, 1.458, 0.117], null, null],
  ['qwen3-7-plus', 'alibaba-qwen-3-7-plus', 'qwen3.7-plus', 2, 0.4, 8, 2.5, 0.2, [2.998, 0.6, 11.991, 3.747, 0.3], 1, 4]
]) {
  const plus = slug === 'qwen3-7-plus';
  const batchSupported = slug !== 'qwen3-8-flash';
  const global = tokenPricingOn({ input, cachedInput, output, currency: 'CNY', sourceId,
    threshold: plus ? 256000 : null, longInput: plus ? 6 : null,
    longCachedInput: plus ? 1.2 : null, longOutput: plus ? 24 : null,
    explicitCaching: { creation: cacheCreate, read: cacheRead },
    region: plus ? '德国/美国（全球部署）' : '德国/日本/美国（全球部署）' });
  if (plus) Object.assign(global.longContext, { explicitCacheCreation: 7.5, explicitCacheRead: 0.6 });
  const internationalPrice = tokenPricingOn({ input: international[0], cachedInput: international[1],
    output: international[2], currency: 'CNY', sourceId, region: '新加坡（国际部署）/美国（美国部署）',
    explicitCaching: { creation: international[3], read: international[4] },
    threshold: plus ? 256000 : null, longInput: plus ? 8.993 : null,
    longCachedInput: plus ? 1.799 : null, longOutput: plus ? 35.972 : null });
  if (plus) Object.assign(internationalPrice.longContext, { explicitCacheCreation: 11.241, explicitCacheRead: 0.899 });
  const price = tokenPricingOn({ input, cachedInput, output, currency: 'CNY', sourceId,
    region: '华北2（北京）', displayQualifier: plus ? '北京 · 输入≤256K' : '北京',
    batchInput, batchOutput,
    threshold: plus ? 256000 : null, longInput: plus ? 6 : null,
    longCachedInput: plus ? 1.2 : null, longOutput: plus ? 24 : null,
    explicitCaching: { creation: cacheCreate, read: cacheRead },
    variants: [
      { ...global, id: 'global', label: '全球部署地区原价', condition: '仅所列地域的全球部署范围；不适用于北京Batch。' },
      { ...internationalPrice, id: 'international', label: '国际/美国部署原价', condition: '币种为官方表列CNY，并非USD换算。' },
      ...(batchSupported ? [{ ...tokenPricingOn({ input, output, currency: 'CNY', sourceId, region: '华北2（北京）',
        threshold: plus ? 256000 : null, longInput: plus ? 6 : null, longOutput: plus ? 24 : null }),
        id: 'batch-chat', label: '北京 Batch Chat', condition: 'Batch Chat价与Batch File价不同；仅mutable ID，固定版本不支持。' }] : []),
      ...(plus ? [{ ...emptyPricing('needs-review', '东京模型卡与统一价格页价差尚未解决，不选取任一数字为确定价。', sourceId),
        id: 'tokyo-conflict', label: '东京价格待复核', currency: 'CNY', billingUnit: '1M tokens',
        region: '日本（东京）', verifiedAt: '2026-10-09',
        condition: '专属模型卡与统一价格页不一致。', sourceIds: [sourceId, 'alibaba-pricing'] }] : [])
    ], note: 'CNY/1M tokens，官方调用原价，不含控制台活动。默认北京；Batch栏为北京mutable ID的Batch File，其他地域和固定版本不支持；缓存与Batch折扣不叠加。香港价格本次未确认。' });
  if (plus) Object.assign(price.longContext, { batchInput: 3, batchOutput: 12, explicitCacheCreation: 7.5, explicitCacheRead: 0.6 });
  applyFieldReview(slug, {
    officialModelId: verifiedFactOn(officialId, sourceId),
    ...(slug === 'qwen3-8-max' ? { parameterCount: verifiedFactOn(2400000000000, sourceId, 'parameters') } : {}),
    releaseDate: reviewFactOn('官方卡未确认mutable型号正式发布日期；snapshot日期不作为发布日。', sourceId),
    contextWindow: verifiedFactOn(1000000, sourceId, 'tokens'), maxOutputTokens: verifiedFactOn(131072, sourceId, 'tokens'),
    inputModalities: verifiedFactOn(['text', 'image', 'video'], sourceId), outputModalities: verifiedFactOn(['text'], sourceId),
    reasoningModes: verifiedFactOn(['thinking', 'non-thinking'], 'alibaba-thinking', null, '混合思考，默认开启；enable_thinking可开关。'),
    reasoningEffortLevels: reviewFactOn('本次未确认该型号统一可选reasoning effort等级。', 'alibaba-thinking'),
    ...Object.fromEntries(['apiAvailable', 'functionCalling', 'toolCalling', 'promptCaching'].map(key => [key, verifiedFactOn(true, sourceId)])),
    structuredOutput: verifiedFactOn(true, sourceId, null, plus ? '美国地域的美国部署范围不支持；其他所列地域支持。' : null),
    webSearch: verifiedFactOn(true, sourceId, null, plus ? '北京/国际/全球部署支持；美国地域的美国部署范围不支持。' : '仅北京和新加坡国际部署支持；其他所列地域不支持。'),
    batchApi: verifiedFactOn(batchSupported, sourceId, null, batchSupported ? '仅华北2（北京）mutable ID支持；固定版本与其他地域不支持。' : '当前专属卡各所列地域均不支持。'),
    fineTuning: verifiedFactOn(false, sourceId), pricing: price
  }, [sourceId, 'alibaba-pricing', 'alibaba-thinking']);
}

for (const [slug, sourceId, releaseDate, input, cachedInput, output] of [
  ['glm-5-3', 'zhipu-glm-5-3', '2026-08-19', 8, 2, 28],
  ['glm-5-3-flash', 'zhipu-glm-5-3-flash', '2026-08-26', 0.8, 0.23, 2.8]
]) {
  const shortForm = text => ({ ...reviewFactOn('官方仅标示缩写；未确认十进制/二进制精确token整数，保留原标示，不用于精确数值排序。', sourceId), officialDisplayValue: text });
  applyFieldReview(slug, { officialModelId: verifiedFactOn(slug.replace('glm-5-3', 'glm-5.3'), sourceId),
    officialAliases: [], aliases: [], releaseDate: verifiedFactOn(releaseDate, 'zhipu-changelog', 'date'),
    contextWindow: shortForm('1M tokens（官方标示）'), maxOutputTokens: shortForm('128K tokens（官方标示）'),
    inputModalities: verifiedFactOn(slug.endsWith('flash') ? ['text', 'image', 'video', 'file'] : ['text'], sourceId),
    outputModalities: verifiedFactOn(['text'], sourceId), apiAvailable: verifiedFactOn(true, sourceId),
    reasoningModes: verifiedFactOn(['thinking (always on)'], sourceId),
    reasoningEffortLevels: verifiedFactOn(['low', 'high', 'max'], sourceId, null, '默认max；不能关闭思考。'),
    batchApi: reviewFactOn('价格页Batch支持型号清单未确认此型号；不按泛用50%政策推算价格。', 'zhipu-pricing'),
    promptCaching: verifiedFactOn(true, 'zhipu-pricing'),
    pricing: tokenPricingOn({ input, cachedInput, output, currency: 'CNY', sourceId: 'zhipu-pricing', region: '中国',
      note: 'CNY/1M tokens标准API价格；缓存存储当前限时免费，不当永久零价；非高峰Coding Plan积分折扣不适用于此API单价。FlashX为独立型号，并非Flash别名。' })
  }, [sourceId, 'zhipu-pricing', 'zhipu-changelog']);
}

// 二次复核只回填取得明确正文证据的字段，不批量续签历史未知值。
for (const slug of ['gpt-oss-120b', 'gpt-oss-20b']) {
  applyFieldReview(slug, {
    releaseDate: verifiedFactOn('2025-08-05', 'openai-gpt-oss-release', 'date'),
    reasoningModes: verifiedFactOn(['reasoning'], 'openai-gpt-oss-release'),
    localDeployment: verifiedFactOn(slug === 'gpt-oss-120b'
      ? '官方发布文说明量化权重可在80GB内存内运行。'
      : '官方发布文说明量化权重需要16GB内存。', 'openai-gpt-oss-release', null,
    '这是官方量化权重的内存说明，不是所有推理框架和上下文配置的统一最低硬件要求。')
  }, [`openai-${slug}`, 'openai-gpt-oss-release']);
}
applyFieldReview('gpt-6-sol', {
  regions: verifiedFactOn(['US', 'EU'], 'openai-data-controls', null,
    '仅表示GPT-6.1 Sol支持的API数据驻留范围；账号资格、地区处理端点和工具限制另受官方政策约束，不代表全球用户可无条件访问。')
}, ['openai-gpt-6-1-sol', 'openai-data-controls']);

for (const model of currentModels.filter(item => item.vendorSlug === 'anthropic')) {
  const sources = ['anthropic-effort', 'anthropic-structured-outputs', 'anthropic-web-search-tool',
    'anthropic-computer-use-tool', 'anthropic-code-execution-tool', 'anthropic-glossary',
    'anthropic-weights-publication', 'anthropic-deprecations'];
  const promptSource = `anthropic-${model.slug.replace('claude-', '')}-system-prompts`;
  applyFieldReview(model.slug, {
    reasoningEffortLevels: verifiedFactOn(['low', 'medium', 'high', 'xhigh', 'max'], 'anthropic-effort', null,
      '逐型号支持表确认完整等级；默认effort与全部可选等级区分。'),
    structuredOutput: verifiedFactOn(true, 'anthropic-structured-outputs', null,
      'JSON schema输出与strict tool use；合作云平台实现和限制不同，不表示各平台功能完全一致。'),
    computerUse: verifiedFactOn(true, 'anthropic-computer-use-tool', null,
      '模型生成工具请求，由客户端提供执行环境；5.5使用新toolset，Claude API/Google Cloud等接入条件不同。'),
    codeExecution: verifiedFactOn(true, 'anthropic-code-execution-tool', null,
      '限定Claude API、Claude Platform on AWS及Microsoft Foundry的Hosted on Anthropic部署，不能外推全部云平台。'),
    webSearch: verifiedFactOn(true, 'anthropic-web-search-tool', null,
      'Opus5.5精确ID示例与Claude4.6及以后支持范围/代码执行兼容表交叉核对；Bedrock不提供此server tool，组织权限可能禁用。未调用账号API。'),
    fineTuning: verifiedFactOn(false, 'anthropic-glossary', null,
      '仅指Claude API目前不提供微调；未确认各当前型号在Bedrock的微调能力。'),
    openWeights: verifiedFactOn(false, 'anthropic-weights-publication', null,
      '厂商公开权重政策与当前型号托管渠道交叉核对，不将API商业使用条款当作开放权重许可证。'),
    deprecationDate: unpublishedFactOn('官方状态表为Active，Deprecated列N/A，目前没有安排的弃用日期。', 'anthropic-deprecations'),
    shutdownDate: unpublishedFactOn('官方仅公开不早于某日的退役承诺，未给出确定关闭日；不把承诺日期当关闭日期。', 'anthropic-deprecations'),
    ...(model.slug !== 'claude-mythos-5-1' ? {
      webAvailable: verifiedFactOn(true, promptSource, null, '官方system prompts正文说明该型号用于claude.ai和Claude apps；仍受套餐、组织和地区限制。')
    } : {})
  }, [...sources, ...(model.slug !== 'claude-mythos-5-1' ? [promptSource] : [])]);
}
for (const slug of ['llama-4-scout', 'llama-4-maverick']) {
  applyFieldReview(slug, {
    ...Object.fromEntries(['functionCalling', 'toolCalling', 'structuredOutput'].map(field => [field,
      reviewFactOn('模型卡没有确认统一原生托管工具/JSON schema能力；开放权重与外部工具集成不证明该API字段。', 'meta-llama-models')])),
    fineTuning: verifiedFactOn(true, 'meta-llama-models', null,
      '开放权重允许依许可证微调，指自行部署，不代表Meta托管微调API。'),
    ...(slug === 'llama-4-maverick' ? {
      localDeployment: verifiedFactOn('官方FP8权重可在单台H100 DGX主机运行。', 'meta-llama-models', null,
        '与官方README交叉核对；本次未确认统一最低显存/完整硬件要求，不把Scout的INT4单卡配置外推给Maverick。')
    } : {})
  }, ['meta-llama-models', 'meta-llama-readme']);
}

for (const [slug, sourceId, cloudSource] of [
  ['gemini-3-8-flash', 'google-gemini-3-8-flash', 'google-cloud-gemini-3-8-flash'],
  ['gemini-3-5-flash-lite', 'google-gemini-3-5-flash-lite', 'google-cloud-gemini-3-5-flash-lite'],
  ['gemini-3-1-pro-preview', 'google-gemini-3-1-pro-preview', 'google-cloud-gemini-3-1-pro']
]) {
  applyFieldReview(slug, {
    fineTuning: verifiedFactOn(false, 'google-model-tuning', null,
      '仅指Gemini API/AI Studio当前不提供微调；对应Cloud型号卡也明确Tuning Not supported。'),
    regions: verifiedFactOn(slug === 'gemini-3-1-pro-preview' ? ['global'] : ['global', 'us', 'eu'], cloudSource, null,
      '仅表示Google Cloud Gemini Enterprise Agent Platform模型部署位置，不是Gemini API客户端国家清单。'),
    webAvailable: verifiedFactOn(true, sourceId, null,
      '模型卡提供Try in AI Studio网页试用入口，不等同消费者Gemini应用中可选择该型号。'),
    ...(slug === 'gemini-3-1-pro-preview' ? {
      knowledgeCutoff: verifiedFactOn('2025-01', 'google-gemini-3', 'month'),
      computerUse: reviewFactOn('Cloud专属卡明确不支持；Gemini API当前卡未确认、最新Computer Use名单未列Pro，旧Gemini3指南有泛化支持表述，统一能力仍待平台范围确认。', 'google-computer-use')
    } : {})
  }, [sourceId, cloudSource, 'google-model-tuning', ...(slug === 'gemini-3-1-pro-preview' ? ['google-gemini-3', 'google-computer-use'] : [])]);
}
applyFieldReview('grok-4-7', {
  releaseDate: verifiedFactOn('2026-09-21', 'xai-release-notes', 'date'),
  maxOutputTokens: { ...notApplicableFact('官方明确无独立文本输出上限；不填上下文长度或伪造数值，实际输出仍受请求总上下文等限制。', 'xai-release-notes'), verifiedAt: '2026-10-09' },
  webSearch: verifiedFactOn(true, 'xai-grok-4-7-guide'),
  codeExecution: verifiedFactOn(true, 'xai-grok-4-7-guide'),
  fileSearch: verifiedFactOn(true, 'xai-collections-search', null, '限定Responses API集合搜索，需事先创建vector store/集合。'),
  regions: verifiedFactOn(['global', 'us'], 'xai-regional-endpoints', null,
    '推理端点范围而非用户国家清单；US另加10%，Files/Collections和服务器工具不保证全程位于US。')
}, ['xai-release-notes', 'xai-grok-4-7-guide', 'xai-collections-search', 'xai-regional-endpoints']);
applyFieldReview('grok-build-0-1', { releaseDate: verifiedFactOn('2026-05-19', 'xai-release-notes', 'date', '官方记录为early access，未将其改成稳定GA。') }, ['xai-release-notes']);
for (const slug of ['mistral-large-4', 'mistral-medium-3-5', 'mistral-small-4', 'mistral-large-3']) {
  applyFieldReview(slug, Object.fromEntries(['webSearch', 'fileSearch', 'codeExecution'].map(field => [field,
    verifiedFactOn(true, 'mistral-agent-tools', null,
      '专属型号卡Built-In Tools与工具正文交叉核对；仅限Agents/Conversations的Web Search、Document Library或Code Interpreter，不等同Chat Completions。')
  ])), [slug, 'mistral-agent-tools']);
}
for (const slug of ['mistral-medium-3-5', 'mistral-small-4']) {
  applyFieldReview(slug, {
    reasoningEffortLevels: verifiedFactOn(['none', 'high'], 'mistral-reasoning', null, 'none仍有最小思考，只是不输出thinking chunk。'),
    reasoningModes: verifiedFactOn(['thinking', 'minimal-thinking'], 'mistral-reasoning', null,
      '当前命名API型号的可切换模式；不从其他base/instruct/reasoning变体外推。')
  }, ['mistral-reasoning', ...(slug === 'mistral-small-4' ? ['mistral-small-4-release'] : [])]);
}
applyFieldReview('mistral-medium-3-5', {
  outputModalities: verifiedFactOn(['text'], 'mistral-medium-3-5-release'),
  localDeployment: verifiedFactOn('官方说明可自托管，最少四块GPU。', 'mistral-medium-3-5-release', null,
    '官方未在该段给出统一最低显存；不推算具体GPU型号。')
}, ['mistral-medium-3-5-release']);
applyFieldReview('mistral-small-4', {
  inputModalities: verifiedFactOn(['text', 'image'], 'mistral-small-4-release'),
  outputModalities: verifiedFactOn(['text'], 'mistral-small-4-release'),
  localDeployment: verifiedFactOn('官方列举4×HGX H100、2×HGX H200或1×DGX B200自部署配置。', 'mistral-small-4-release'),
  fineTuning: verifiedFactOn(true, 'mistral-small-4-release', null, '开放权重可自行微调，不代表托管API微调端点。'),
  activeParameterCount: reviewFactOn('当前模型卡为6.5B，发布文为6B（含embedding/output为8B），统计口径冲突未解决，不将它们标交叉一致。', 'mistral-small-4')
}, ['mistral-small-4', 'mistral-small-4-release']);
applyFieldReview('mistral-large-3', {
  inputModalities: verifiedFactOn(['text', 'image'], 'mistral-3-release'),
  outputModalities: verifiedFactOn(['text'], 'mistral-3-release'),
  localDeployment: verifiedFactOn('官方NVFP4 checkpoint可在单节点8×A100或H100运行。', 'mistral-3-release', null,
    '仅该量化checkpoint，不能推广成所有精度的最低配置。')
}, ['mistral-3-release']);
for (const [slug, total] of [['ministral-3-14b', 14000000000], ['ministral-3-8b', 8000000000], ['ministral-3-3b', 3000000000]]) {
  applyFieldReview(slug, {
    parameterCount: verifiedFactOn(total, 'mistral-3-release', 'parameters'),
    inputModalities: verifiedFactOn(['text', 'image'], 'mistral-3-release'),
    localDeployment: verifiedFactOn('支持本地和边缘部署；本次未确认统一最低硬件配置。', 'mistral-3-release')
  }, [`mistral-${slug}`, 'mistral-3-release']);
}
applyFieldReview('codestral-25-08', {
  localDeployment: verifiedFactOn('支持企业云、VPC及本地部署，交付条件需联系Mistral确认。', 'mistral-codestral-25-08-release', null,
    '企业on-prem部署不等于公开下载权重；openWeights与license仍待复核。')
}, ['mistral-codestral-25-08-release', 'mistral-codestral-lifecycle']);

for (const slug of ['deepseek-v4-pro', 'deepseek-v4-1-flash']) {
  applyFieldReview(slug, Object.fromEntries(['webSearch', 'fileSearch', 'computerUse', 'codeExecution'].map(field => [field,
    verifiedFactOn(false, 'deepseek-responses-api', null,
      '仅指官方托管Responses API内置工具：非function的内置tool类型被忽略；不否定模型通过外部Agent/自部署调用这些工具。')
  ])), ['deepseek-responses-api']);
}
applyFieldReview('deepseek-v4-pro', { webAvailable: verifiedFactOn(true, 'deepseek-changelog', null,
  '官方8月13日GA更新记录明确APP/WEB/API同步升级；不是本次账号API调用结果。') }, ['deepseek-changelog']);
applyFieldReview('deepseek-v4-1-flash', {
  openWeights: verifiedFactOn(true, 'deepseek-v4-1-flash-release-zh'),
  localDeployment: verifiedFactOn('官方开放权重并支持社区推理适配。', 'deepseek-v4-1-flash-release-zh', null,
    '最低硬件要求尚未核实；2k GPU及存储集群是大规模部署联系建议，不是最低部署门槛。')
}, ['deepseek-v4-1-flash-release-zh']);
for (const [slug, released, sourceId] of [
  ['qwen3-8-max', '2026-08-02', 'alibaba-qwen-3-8-max'],
  ['qwen3-8-flash', '2026-08-26', 'alibaba-qwen-3-8-flash'],
  ['qwen3-7-plus', '2026-06-01', 'alibaba-qwen-3-7-plus']
]) {
  applyFieldReview(slug, {
    releaseDate: verifiedFactOn(released, 'alibaba-model-releases', 'date', '官方表列上线日期，不是snapshot ID内日期。'),
    fileSearch: verifiedFactOn(true, 'alibaba-file-search', null, '仅限Responses API百炼知识库检索，不是任意本地文件系统搜索。'),
    codeExecution: verifiedFactOn(true, 'alibaba-code-interpreter', null,
      '经Responses API使用；3.8系列需要思考模式，Flash仅Responses，不外推所有接口。'),
    webAvailable: verifiedFactOn(true, sourceId, null, '仅指百炼模型体验中心，不证明消费者Qwen网站可切换到此精确型号。'),
    regions: verifiedFactOn(['cn-beijing', 'ap-southeast-1', 'eu-central-1', 'us-east-1', 'ap-northeast-1', 'cn-hongkong'], sourceId, null,
      '模型卡六地域与Responses端点交叉核对，能力/价格随部署范围不同；Virginia全球/美国部署模式不是两个物理区域。'),
    ...(slug !== 'qwen3-7-plus' ? {
      reasoningEffortLevels: verifiedFactOn(['low', 'medium', 'xhigh'], 'alibaba-chat-completions', null,
        '默认xhigh；high/max映射xhigh、minimal映射low、none关闭思考。不能与thinking_budget同时设置。')
    } : {})
  }, [sourceId, 'alibaba-model-releases', 'alibaba-file-search', 'alibaba-code-interpreter', 'alibaba-responses-api', 'alibaba-chat-completions']);
}
applyFieldReview('glm-5-3', Object.fromEntries(['functionCalling', 'toolCalling', 'structuredOutput'].map(field => [field,
  verifiedFactOn(true, 'zhipu-glm-5-3', null, '专属能力表与glm-5.3精确工具请求交叉核对，未执行账号API。')
])), ['zhipu-glm-5-3', 'zhipu-function-calling']);
applyFieldReview('glm-5-3-flash', {
  toolCalling: verifiedFactOn(true, 'zhipu-glm-5-3-flash'),
  openWeights: reviewFactOn('型号卡称开源前沿模型，但本次未确认允许域名内的实际权重交付；不继续把商用API型号推断为非开放权重。', 'zhipu-glm-5-3-flash')
}, ['zhipu-glm-5-3-flash']);
applyFieldReview('kimi-k3', {
  releaseDate: { ...verifiedFactOn('2026-07-16', 'moonshot-kimi-k3', 'date'), verificationMethod: 'manual' },
  positioning: { ...verifiedFactOn('长程编程、知识工作和深度推理', 'moonshot-kimi-k3'), verificationMethod: 'manual' },
  webAvailable: { ...verifiedFactOn(true, 'moonshot-kimi-k3', null, '官网提供体验Kimi产品入口；不据此推断未确认的原生API工具或价格。'), verificationMethod: 'manual' }
}, ['moonshot-kimi-k3', 'moonshot-kimi-k3-repository']);

// 模型级复核日期表示本次复核完成，不意味着未确认字段也被核实。
for (const slug of ['llama-4-scout', 'llama-4-maverick', 'kimi-k3']) {
  applyFieldReview(slug, {}, slug.startsWith('llama') ? ['meta-llama-models', 'meta-llama-sku-types'] : ['moonshot-kimi-k3-repository']);
}
// 历史服务名和部署方式不是地区；保留原证据及日期，不作为当次地区复核续签。
for (const slug of ['deepseek-v4-pro', 'mistral-medium-3-5', 'mistral-small-4', 'mistral-large-3',
  'ministral-3-14b', 'ministral-3-8b', 'ministral-3-3b', 'codestral-25-08']) {
  const model = currentModels.find(item => item.slug === slug);
  const previousRegions = model.regions;
  model.accessMethods = { ...previousRegions,
    note: '历史访问／部署方式记录；保留原来源与核查日期，不代表当前版本的全部访问资格。' };
  model.regions = { ...previousRegions, value: null, status: 'needs-review',
    note: '旧值记录的是访问／部署方式，不是服务地区；具体地区范围尚未核实，保留原来源与核查日期。' };
}
for (const model of currentModels) {
  const facts = Object.values(model).filter(value => isFact(value) && 'value' in value);
  const verified = facts.filter(fact => fact.status === 'verified').length;
  const pending = facts.filter(fact => fact.status === 'needs-review').length;
  const unknown = facts.filter(fact => ['official-unpublished', 'unpublished'].includes(fact.status)).length;
  model.verification = { ...model.verification, checkedAt: model.lastVerifiedAt, nextReviewAt: model.nextReviewAt,
    status: pending && !verified ? '待复核' : pending || unknown ? '部分核实' : '已核实',
    confidence: pending || unknown ? 'partial' : 'verified', verifiedFieldCount: verified,
    pendingFieldCount: pending, sourceCount: model.sources.length };
}
archivedModels.push(...lifecycleArchives);

export const currentAiModels = currentModels;
export const archivedAiModels = archivedModels;
export const allAiModels = currentAiModels;
export const modelRoutes = currentAiModels.map((model) => `/ai-models/${model.slug}`);

export function getModelBySlug(slug) {
  return currentAiModels.find((model) => model.slug === slug);
}

export function getModelDataStats(models = currentAiModels, sources = modelSources, { asOf = new Date().toISOString().slice(0, 10) } = {}) {
  const facts = models.flatMap((model) => Object.values(model).filter(isFact));
  const pricingComplete = models.filter((model) => (
    typeof model.pricing.standard.input === 'number' && typeof model.pricing.standard.output === 'number'
  )).length;
  const updatedAt = models.map((model) => model.lastVerifiedAt).filter(Boolean).sort().at(-1) || MODEL_AUDIT_DATE;
  return {
    currentModelCount: models.length,
    vendorCount: new Set(models.map((model) => model.vendorSlug)).size,
    familyCount: new Set(models.map((model) => model.familySlug)).size,
    apiModelCount: models.filter((model) => model.apiAvailable.value === true).length,
    openWeightModelCount: models.filter((model) => model.openWeights.value === true).length,
    previewModelCount: models.filter((model) => model.releaseChannel === 'preview').length,
    sitemapUrlCount: models.length + 1,
    verifiedModelCount: models.filter((model) => model.lastVerifiedAt === updatedAt).length,
    verifiedFieldCount: facts.filter((fact) => fact.status === 'verified').length,
    officialUnpublishedFieldCount: facts.filter((fact) => ['official-unpublished', 'unpublished'].includes(fact.status)).length,
    pendingReviewFieldCount: facts.filter((fact) => fact.status === 'needs-review').length,
    staleFieldCount: models.reduce((count, model) => count
      + Object.entries(model).filter(([field, fact]) => isFact(fact) && isModelFieldOverdue(fact, field, asOf)).length
      + (model.pricing.variants || []).filter(variant => isModelFieldOverdue(variant, 'pricing', asOf)).length
      + (model.benchmarks || []).filter(benchmark => isModelFieldOverdue(benchmark, 'benchmarks', asOf)).length, 0),
    staleModelCount: models.filter(model => model.nextReviewAt < asOf).length,
    priceCompleteModelCount: pricingComplete,
    deprecatedModelCount: models.filter((model) => ['deprecated', 'retired'].includes(model.lifecycleStatus)).length,
    sourceCount: sources.length,
    updatedAt
  };
}

export { modelSources };
