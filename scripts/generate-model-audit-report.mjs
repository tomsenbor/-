import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archivedAiModels, currentAiModels, getModelDataStats, modelSources } from '../src/lib/model-data.mjs';
import { checkModelFreshness } from './check-model-freshness.mjs';

export const DEFAULT_REPORT_PATH = 'docs/research/generated-ai-models-data-audit-2026-07-22.md';

export function buildAuditReport({ asOf = new Date().toISOString().slice(0, 10), accessAudit = null } = {}) {
  const stats = getModelDataStats(currentAiModels, modelSources, { asOf });
  const latestSourceReviewDate = modelSources.map((source) => source.verifiedAt).filter(Boolean).sort().at(-1) || stats.updatedAt;
  const freshness = checkModelFreshness(currentAiModels, { asOf });
  const verifiedSourceCount = modelSources.filter((source) => source.verificationStatus === 'verified').length;
  const latestReviewSourceCount = modelSources.filter((source) => source.verifiedAt === latestSourceReviewDate).length;
  const pendingSourceCount = modelSources.length - verifiedSourceCount;
  const lines = [
    '# AI 模型数据审计报告', '',
    `生成日期：${asOf}`,
    `最新人工来源复核日期：${latestSourceReviewDate}`, '',
    '## 汇总', '',
    `- 当前模型：${stats.currentModelCount}`,
    `- 排除与归档记录：${archivedAiModels.length}`,
    `- 已核实字段：${stats.verifiedFieldCount}`,
    `- 官方未公开字段：${stats.officialUnpublishedFieldCount}`,
    `- 待复核字段：${stats.pendingReviewFieldCount}`,
    `- 价格完整模型：${stats.priceCompleteModelCount}`,
    `- 官方来源：${stats.sourceCount}`,
    `- 历史记录中已有人工核查记录的官方来源：${verifiedSourceCount}`,
    `- 最新核查日期记录来源：${latestSourceReviewDate}（${latestReviewSourceCount} 条）`,
    `- 待人工复核官方来源：${pendingSourceCount}`,
    `- 过期数据：${freshness.summary.staleModels}`,
    `- 超过字段核查周期：${freshness.summary.staleFields}`,
    `- 结构错误：${freshness.errors.length}`, '',
    '## 厂商与当前模型', ''
  ];
  for (const vendor of [...new Set(currentAiModels.map((model) => model.vendorSlug))]) {
    lines.push(`- ${vendor}: ${currentAiModels.filter((model) => model.vendorSlug === vendor).map((model) => model.name).join('、')}`);
  }
  lines.push('', '## 当次来源访问与历史核查', '');
  if (accessAudit) {
    lines.push(`- 来源访问日期：${accessAudit.asOf}`,
      `- HTTP成功：${accessAudit.results.filter(item => item.reachable).length}/${accessAudit.results.length}`,
      `- 收到可读正文：${accessAudit.results.filter(item => item.bodyReadable).length}（不是事实自动核实）`,
      ...accessAudit.results.filter(item => item.needsManualReview).map(item => `- ${item.id}：本次${item.error || `HTTP ${item.status}`}；历史人工记录${item.manualVerified ? '存在' : '无'}，不自动撤销事实。`));
  } else lines.push('- 本报告未附当次网络访问结果；历史verified记录不能证明今天可访问。');
  lines.push('', '## 待复核字段与来源', '');
  for (const model of currentAiModels) {
    const pending = Object.entries(model).filter(([, fact]) => fact?.status === 'needs-review').map(([field]) => field);
    if (pending.length) lines.push(`- ${model.name}：${pending.join('、')}`);
    for (const variant of model.pricing.variants || []) if (variant.status === 'needs-review') lines.push(`- ${model.name}价格：${variant.label}；${variant.note}`);
  }
  lines.push(...modelSources.filter(source => source.verificationStatus !== 'verified').map(source => `- 来源${source.id}：${source.reviewNote}`));
  lines.push('', '## 超过建议周期', '');
  if (freshness.warnings.length) lines.push(...freshness.warnings.map((item) => `- ${item}`));
  else lines.push('- 无超过建议核查日期的数据。');
  for (const model of archivedAiModels.filter((model) => model.exclusionReason?.includes('needs-review'))) {
    lines.push(`- ${model.name}（${model.slug}）：${model.exclusionReason}`);
  }
  lines.push('', '> 本报告由版本化模型数据生成，不会自动修改人工确认的数据。', '');
  return lines.join('\n');
}

export async function writeAuditReport(outputPath = DEFAULT_REPORT_PATH, options = {}) {
  const target = resolve(outputPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, buildAuditReport(options), 'utf8');
  return target;
}

async function main() {
  const accessAudit = process.argv[3] ? JSON.parse(await readFile(process.argv[3], 'utf8')) : null;
  const target = await writeAuditReport(process.argv[2] || DEFAULT_REPORT_PATH, { accessAudit });
  console.log(`模型数据审计报告已生成：${target}`);
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) await main();
