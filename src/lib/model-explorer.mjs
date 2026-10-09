import { modelTasks, modelVendors } from './model-content.mjs';
import { isModelFieldOverdue } from './model-data.mjs';

const normalize = (value) => String(value ?? '').trim().toLocaleLowerCase('zh-CN');
const vendorById = new Map(modelVendors.map((vendor) => [vendor.id, vendor]));
const taskById = new Map(modelTasks.map((task) => [task.id, task]));

const FACT_LABELS = Object.freeze({
  'needs-review': '待复核',
  'official-unpublished': '官方未公开',
  unpublished: '官方尚未公开',
  'not-applicable': '不适用'
});

const currentReviewDate = () => new Date().toISOString().slice(0, 10);

export function getModelFactReview(fact, field = '', { asOf = currentReviewDate() } = {}) {
  const recordedStatus = fact?.status || 'needs-review';
  const hasValue = fact?.value !== null && fact?.value !== undefined || Boolean(fact?.officialDisplayValue);
  const status = recordedStatus === 'verified' && (!hasValue || !fact?.sourceId || !fact?.verifiedAt)
    ? 'needs-review' : recordedStatus;
  const overdue = isModelFieldOverdue(fact, field, asOf);
  const label = status === 'verified' ? '已核实' : FACT_LABELS[status] || '待复核';
  return {
    status: overdue ? 'overdue' : status,
    recordedStatus,
    label: overdue ? `${label} · 核查已超期，待复核` : label,
    overdue,
    verifiedAt: fact?.verifiedAt || null,
    sourceId: fact?.sourceId || null
  };
}

export function getPricingTierReview(pricing, tier, options = {}) {
  const requiredValues = {
    standard: [pricing?.standard?.input, pricing?.standard?.output],
    cachedInput: [pricing?.standard?.cachedInput],
    batch: [pricing?.batch?.input, pricing?.batch?.output],
    longContext: [pricing?.longContext?.threshold, pricing?.longContext?.input, pricing?.longContext?.cachedInput, pricing?.longContext?.output],
    priority: [pricing?.priority?.input, pricing?.priority?.output],
    cacheWrites: [pricing?.cacheWrites?.fiveMinutes, pricing?.cacheWrites?.oneHour],
    explicitCaching: [pricing?.explicitCaching?.creation, pricing?.explicitCaching?.read],
    variant: [pricing?.standard?.input, pricing?.standard?.cachedInput, pricing?.standard?.output,
      ...(typeof pricing?.batch?.input === 'number' || typeof pricing?.batch?.output === 'number' ? [pricing.batch.input, pricing.batch.output] : []),
      ...(typeof pricing?.longContext?.threshold === 'number' ? [pricing.longContext.input, pricing.longContext.cachedInput, pricing.longContext.output] : []),
      ...(typeof pricing?.priority?.input === 'number' ? [pricing.priority.input, pricing.priority.output] : []),
      ...(pricing?.explicitCaching ? [pricing.explicitCaching.creation, pricing.explicitCaching.read] : [])]
  };
  const complete = tier === 'region'
    ? Boolean(pricing?.region && pricing?.currency)
    : Boolean(pricing?.currency && pricing?.billingUnit) && requiredValues[tier]?.every(value => typeof value === 'number' && Number.isFinite(value));
  const status = pricing?.status === 'verified' && !complete ? 'needs-review' : pricing?.status;
  const review = getModelFactReview({ ...pricing, status, value: complete ? true : null }, `pricing.${tier}`, options);
  return { ...review, recordedStatus: pricing?.status || 'needs-review', complete: Boolean(complete) };
}

export function getModelReviewSummary(model, { asOf = currentReviewDate() } = {}) {
  const fields = Object.entries(model).filter(([, value]) => value?.status && value?.verifiedAt);
  fields.push(...(model.pricing?.variants || []).map(variant => ['pricing.variants', variant]));
  fields.push(...(model.benchmarks || []).map(benchmark => ['benchmarks', benchmark]));
  const overdueCount = fields.filter(([field, value]) => isModelFieldOverdue(value, field, asOf)).length;
  const pendingCount = fields.filter(([, value]) => value.status === 'needs-review').length;
  const issues = [overdueCount ? `${overdueCount} 项超期` : null, pendingCount ? `${pendingCount} 项待复核` : null].filter(Boolean);
  return {
    overdueCount,
    pendingCount,
    label: issues.length ? `字段记录：${issues.join(' · ')}` : ''
  };
}

export function getOfficialModelIdValue(officialModelId) {
  return typeof officialModelId === 'string' ? officialModelId : officialModelId?.value ?? null;
}

export function formatOfficialModelId(officialModelId) {
  const value = getOfficialModelIdValue(officialModelId);
  return value || FACT_LABELS[officialModelId?.status] || '待复核';
}

const formatCompactNumber = (value) => {
  if (!Number.isFinite(value)) return String(value);
  if (value >= 1_000_000_000_000) return `${Number((value / 1_000_000_000_000).toFixed(2))}T`;
  if (value >= 1_000_000_000) return `${Number((value / 1_000_000_000).toFixed(2))}B`;
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(2))}M`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(2))}K`;
  return String(value);
};

export function formatModelFact(fact, { joiner = ' · ' } = {}) {
  if (fact?.officialDisplayValue && fact.sourceId && fact.verifiedAt && fact.verificationMethod) return fact.officialDisplayValue;
  if (!fact || fact.status !== 'verified' || fact.value === null || fact.value === undefined) {
    return FACT_LABELS[fact?.status] || '待复核';
  }
  if (Array.isArray(fact.value)) return fact.value.join(joiner);
  if (typeof fact.value === 'boolean') return fact.value ? '支持' : '不支持';
  if (typeof fact.value === 'number') {
    const value = formatCompactNumber(fact.value);
    if (fact.unit === 'tokens') return `${value} tokens`;
    if (fact.unit === 'parameters') return `${value} 参数`;
    if (fact.unit === 'experts') return `${value} experts`;
    return fact.unit ? `${value} ${fact.unit}` : value;
  }
  return String(fact.value);
}

const currencySymbol = (currency) => ({ USD: '$', CNY: '¥', EUR: '€' })[currency] || `${currency} `;

export function formatPricingAmount(pricing, value) {
  if (typeof value !== 'number') return FACT_LABELS[pricing?.status] || '未确认单价';
  return `${currencySymbol(pricing.currency)}${value} / ${pricing.billingUnit}`;
}

export function formatStandardPrice(pricing, key) {
  const value = pricing?.standard?.[key];
  if (typeof value !== 'number' && pricing?.variants?.length) return '分条件定价，详见详情';
  const amount = formatPricingAmount(pricing, value);
  return typeof value === 'number' && pricing.displayQualifier ? `${amount}（${pricing.displayQualifier}）` : amount;
}

export function formatPricingSummary(pricing) {
  if (typeof pricing?.standard?.input !== 'number' || typeof pricing?.standard?.output !== 'number') {
    if (pricing?.variants?.length) return '分条件定价，详见详情';
    return FACT_LABELS[pricing?.status] || '待复核';
  }
  return `输入 ${formatStandardPrice(pricing, 'input')} · 输出 ${formatStandardPrice(pricing, 'output')}`;
}

export function formatLongContextPrice(pricing) {
  const long = pricing?.longContext;
  if (typeof long?.threshold !== 'number') return formatPricingAmount(pricing, null);
  const amount = value => formatPricingAmount(pricing, value);
  const parts = [`输入>${formatCompactNumber(long.threshold)} tokens：输入 ${amount(long.input)} · 缓存 ${amount(long.cachedInput)} · 输出 ${amount(long.output)}`];
  if (typeof long.batchInput === 'number') parts.push(`长上下文Batch 输入 ${amount(long.batchInput)} · 输出 ${amount(long.batchOutput)}`);
  if (typeof long.cacheWriteFiveMinutes === 'number') parts.push(`长上下文缓存写入：5分钟 ${amount(long.cacheWriteFiveMinutes)} · 1小时 ${amount(long.cacheWriteOneHour)}`);
  if (typeof long.explicitCacheCreation === 'number') parts.push(`长上下文显式缓存创建 ${amount(long.explicitCacheCreation)} · 命中 ${amount(long.explicitCacheRead)}`);
  return parts.join('；');
}

export function formatSourceReviewStatus(source) {
  if (source?.verificationStatus !== 'verified' || !source.verifiedAt) return '待复核';
  return source.crossChecked ? '已交叉核对' : '单页已核实';
}

export function formatPriceVariant(pricing) {
  if (pricing?.status !== 'verified') return FACT_LABELS[pricing?.status] || '待复核';
  const amount = value => formatPricingAmount(pricing, value);
  const parts = [`输入 ${amount(pricing.standard?.input)} · 缓存 ${amount(pricing.standard?.cachedInput)} · 输出 ${amount(pricing.standard?.output)}`];
  if (typeof pricing.batch?.input === 'number' || typeof pricing.batch?.output === 'number') {
    parts.push(`Batch 输入 ${amount(pricing.batch.input)} · 输出 ${amount(pricing.batch.output)}`);
  }
  if (typeof pricing.longContext?.threshold === 'number') {
    parts.push(formatLongContextPrice(pricing));
  }
  if (typeof pricing.priority?.input === 'number') parts.push(`Priority 输入 ${amount(pricing.priority.input)} · 输出 ${amount(pricing.priority.output)}`);
  if (pricing.explicitCaching) parts.push(`显式缓存创建 ${amount(pricing.explicitCaching.creation)} · 命中 ${amount(pricing.explicitCaching.read)}`);
  return parts.join('；');
}

export function getLifecycleLabel(status) {
  return ({
    stable: '稳定', preview: '预览', experimental: '实验', deprecated: '已弃用',
    retired: '已退役', 'open-weight': '开放权重', 'needs-review': '待复核'
  })[status] || status;
}

export function getModelStats(models, vendors) {
  const reviewedCount = models.filter((model) => Boolean(model.lastVerifiedAt)).length;
  const pendingFieldCount = models.reduce((sum, model) => sum + Object.values(model).filter((value) => value?.status === 'needs-review').length, 0);
  const updatedAt = models.map((model) => model.lastVerifiedAt).filter(Boolean).sort().at(-1) || null;
  return {
    modelCount: models.length,
    vendorCount: new Set(models.map((model) => model.vendorSlug)).size,
    familyCount: new Set(models.map((model) => model.family)).size,
    reviewedCount,
    pendingCount: pendingFieldCount,
    staleCount: models.filter((model) => updatedAt && model.nextReviewAt < updatedAt).length,
    updatedAt
  };
}

export function searchModels(models, query, { vendors = modelVendors, tasks = modelTasks } = {}) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [...models];
  const vendorsById = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const tasksById = new Map(tasks.map((task) => [task.id, task]));

  return models.filter((model) => {
    const vendor = vendorsById.get(model.vendorSlug);
    const factValues = [
      model.inputModalities, model.outputModalities, model.reasoningModes, model.reasoningEffortLevels
    ].flatMap((fact) => Array.isArray(fact?.value) ? fact.value : [fact?.value]).filter(Boolean);
    const searchText = [
      model.name, getOfficialModelIdValue(model.officialModelId), model.family, model.summary, model.type,
      vendor?.name, ...(model.officialAliases || []), ...factValues,
      ...(model.classificationStatus === 'needs-review' ? [] : model.taskIds.map((taskId) => tasksById.get(taskId)?.name).filter(Boolean))
    ].map(normalize).join(' ');
    return searchText.includes(normalizedQuery);
  });
}

function contextBucket(model) {
  const value = model.contextWindow?.value;
  if (typeof value !== 'number') return 'unknown';
  if (value > 500000) return 'long';
  if (value > 128000) return 'medium';
  return 'standard';
}

function priceBucket(model) {
  if (model.pricing.status === 'not-applicable') return 'not-applicable';
  if (model.pricing.status !== 'verified' || !model.pricing.currency
    || model.pricing.billingUnit !== '1M tokens' || typeof model.pricing.standard.input !== 'number') return 'unknown';
  const bucket = model.pricing.standard.input <= 1 ? 'low' : model.pricing.standard.input <= 3 ? 'medium' : 'high';
  return `${model.pricing.currency}:${bucket}`;
}

export function getModelPriceFilterOptions(models) {
  const currencies = [...new Set(models.filter(model => model.pricing.status === 'verified'
    && model.pricing.billingUnit === '1M tokens' && typeof model.pricing.standard.input === 'number')
    .map(model => model.pricing.currency))].filter(Boolean);
  return [...currencies.flatMap(currency => [
    [`${currency}:low`, `${currency} ≤ 1 / 1M tokens`],
    [`${currency}:medium`, `${currency} 1–3 / 1M tokens`],
    [`${currency}:high`, `${currency} > 3 / 1M tokens`]
  ]), ['unknown', '待复核'], ['not-applicable', '不适用']];
}

export function filterModels(models, filters = {}) {
  return models.filter((model) => {
    if (filters.taskId && filters.taskId !== 'all' && (model.classificationStatus === 'needs-review' || !model.taskIds.includes(filters.taskId))) return false;
    if (filters.vendorId && filters.vendorId !== 'all' && model.vendorSlug !== filters.vendorId) return false;
    if (filters.family && filters.family !== 'all' && model.family !== filters.family) return false;
    if (filters.type && filters.type !== 'all' && (model.type !== filters.type || model.classificationStatus === 'needs-review' && filters.type !== '待复核')) return false;
    if (filters.lifecycleStatus === 'current' && ['deprecated', 'retired'].includes(model.lifecycleStatus)) return false;
    if (filters.lifecycleStatus && !['all', 'current'].includes(filters.lifecycleStatus)
      && (model.lifecycleStatus !== filters.lifecycleStatus || model.classificationStatus === 'needs-review' && filters.lifecycleStatus !== 'needs-review')) return false;
    if (filters.modality && filters.modality !== 'all') {
      const modalities = [...(model.inputModalities.value || []), ...(model.outputModalities.value || [])];
      if (!modalities.includes(filters.modality)) return false;
    }
    if (filters.apiAvailability && filters.apiAvailability !== 'all' && String(model.apiAvailable.value) !== filters.apiAvailability) return false;
    if (filters.contextBucket && filters.contextBucket !== 'all' && contextBucket(model) !== filters.contextBucket) return false;
    if (filters.weightAvailability && filters.weightAvailability !== 'all' && String(model.openWeights.value) !== filters.weightAvailability) return false;
    if (filters.priceBucket && filters.priceBucket !== 'all') {
      const selected = ['low', 'medium', 'high'].includes(filters.priceBucket) ? `USD:${filters.priceBucket}` : filters.priceBucket;
      if (priceBucket(model) !== selected) return false;
    }
    if (filters.releaseBucket && filters.releaseBucket !== 'all') {
      const year = String(model.releaseDate.value || '').slice(0, 4) || 'unknown';
      if (year !== filters.releaseBucket) return false;
    }
    if (filters.verificationStatus && filters.verificationStatus !== 'all' && model.verification.status !== filters.verificationStatus) return false;
    return true;
  });
}

export function sortModels(models, sortKey = 'recommended') {
  if (sortKey === 'recommended') return [...models];
  const valueFor = {
    latest: (model) => Date.parse(model.releaseDate.value || '') || null,
    verified: (model) => Date.parse(model.lastVerifiedAt || '') || null,
    context: (model) => typeof model.contextWindow.value === 'number' ? model.contextWindow.value : null,
    price: (model) => model.pricing.status === 'verified' && model.pricing.currency
      && typeof model.pricing.standard.input === 'number' ? model.pricing.standard.input : null
  }[sortKey];
  if (!valueFor) return [...models];
  const priceGroups = sortKey === 'price' ? [...new Set(models.filter(model => valueFor(model) !== null)
    .map(model => `${model.pricing.currency}/${model.pricing.billingUnit}`))] : [];
  return models.map((model, index) => ({ model, index })).sort((left, right) => {
    const leftValue = valueFor(left.model);
    const rightValue = valueFor(right.model);
    if (leftValue === null && rightValue !== null) return 1;
    if (leftValue !== null && rightValue === null) return -1;
    if (sortKey === 'price' && leftValue !== null && rightValue !== null) {
      const group = model => priceGroups.indexOf(`${model.pricing.currency}/${model.pricing.billingUnit}`);
      const groupDifference = group(left.model) - group(right.model);
      if (groupDifference) return groupDifference;
    }
    if (leftValue === null || rightValue === null || leftValue === rightValue) return left.index - right.index;
    return sortKey === 'price' ? leftValue - rightValue : rightValue - leftValue;
  }).map(({ model }) => model);
}

export function getVendorSummaries(models, vendors) {
  return vendors.map((vendor) => {
    const vendorModels = models.filter((model) => model.vendorSlug === vendor.id);
    return { ...vendor, modelCount: vendorModels.length, representativeModels: vendorModels.slice(0, 3).map((model) => model.name) };
  });
}

export function getTaskSummaries(models, tasks) {
  return tasks.map((task) => {
    const taskModels = models.filter((model) => model.classificationStatus !== 'needs-review' && model.taskIds.includes(task.id));
    return { ...task, modelCount: taskModels.length, representativeModels: taskModels.slice(0, 3).map((model) => model.name) };
  });
}

export function toggleComparisonSlug(current, slug, max = 4) {
  if (current.includes(slug)) return current.filter((item) => item !== slug);
  if (current.length >= max) return current;
  return [...current, slug];
}

export function buildComparisonRows(models) {
  const rows = [
    ['模型', (model) => model.name],
    ['官方模型 ID', (model) => formatOfficialModelId(model.officialModelId)],
    ['厂商', (model) => vendorById.get(model.vendorSlug)?.name || model.vendorSlug],
    ['家族', (model) => model.family],
    ['生命周期', (model) => getLifecycleLabel(model.lifecycleStatus)],
    ['模型类型', (model) => model.type],
    ['上下文', (model) => formatModelFact(model.contextWindow)],
    ['最大输出', (model) => formatModelFact(model.maxOutputTokens)],
    ['输入模态', (model) => formatModelFact(model.inputModalities)],
    ['输出模态', (model) => formatModelFact(model.outputModalities)],
    ['推理模式', (model) => formatModelFact(model.reasoningModes)],
    ['API', (model) => formatModelFact(model.apiAvailable)],
    ['开放权重', (model) => formatModelFact(model.openWeights)],
    ['标准输入价格', (model) => formatStandardPrice(model.pricing, 'input')],
    ['标准输出价格', (model) => formatStandardPrice(model.pricing, 'output')],
    ['最后核查', (model) => model.lastVerifiedAt]
  ];
  return rows.map(([label, getValue]) => ({ label, values: models.map(getValue) }));
}

export function getVendorName(vendorId) {
  return vendorById.get(vendorId)?.name || vendorId;
}

export function getTaskName(taskId) {
  return taskById.get(taskId)?.name || taskId;
}
