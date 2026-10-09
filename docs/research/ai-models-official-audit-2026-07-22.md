# AI 模型官方资料审计（2026-07-22）

> 文件名保留首次审计日期。最新逐字段复核日期为 **2026-10-09**；下面7月与8月目录、数量及结论是历史快照，不是当前状态。最新目录见 `site-maintenance-catalog-2026-10-09.md`，当前字段/价格结论见文末。

## 审计口径

- 只使用任务允许的厂商官方模型目录、模型页、API/价格文档、发布公告、技术报告和弃用页。
- 本次访问日期统一为 `2026-07-22`；未在官方页面直接确认的数字不进入正式数据。
- 主目录只收录截至核查日已由官方确认发布、当前仍向用户提供、属于对应厂商最新或主力产品线，且未标记为 Previous、Legacy、Deprecated、Retired 或 Shutdown 的条目。公开 API model ID 不是产品型模型进入主目录的前置条件。
- `*-latest`、兼容 alias、日期快照和 Preview snapshot 只保存在别名/快照字段，不生成独立详情页。
- Previous、Legacy、Deprecated、Retired、Shutdown 及已被同定位新版本替换的模型不参与主目录、搜索、筛选、统计、ItemList、sitemap 或详情页生成。
- 价格保留官方原币种、地区、计费单位和分段规则；限时活动价不作为永久标准价。

## 2026-08-05 人工来源复核回填

- 最新人工复核日期：`2026-08-05`。文件名保留首次正式审计日期 `2026-07-22`，正文日期按实际复核时间更新。
- 53 个登记来源均已人工打开官方页面复核；来源级记录已写入 `verificationMethod`、`verificationStatus`、`verifiedAt`、`pageTitle`、`finalUrl` 与 `reviewNote`。
- 同厂商多个官方页面能够交叉印证的记录标记为 `cross-checked`；仅由单一官方页面确认的记录标记为 `manual`。
- 31 个当前模型与 10 个厂商目录保持不变；本次只更新核查时间和来源审计元数据，不改写模型参数、价格、发布时间或生命周期。
- 3 个普通待复核字段继续保持 `needs-review`，385 个官方未公开字段继续保持 `official-unpublished` 或 `unpublished`，未因本次来源复核升级为 `verified`。

## 最终当前模型主目录

官方候选 31 个，最终确认 31 个。Kimi K3 已在 Moonshot 官网确认发布和产品可用，以“产品已发布、API 信息未公开”的状态进入当前目录。

| 厂商 | 当前模型数 | 当前模型 |
| --- | ---: | --- |
| OpenAI | 6 | GPT-5.6 Sol、GPT-5.6 Terra、GPT-5.6 Luna、GPT-5.3-Codex、gpt-oss-120b、gpt-oss-20b |
| Anthropic | 3 | Claude Sonnet 5、Claude Opus 4.8、Claude Haiku 4.5 |
| Google | 3 | Gemini 3.1 Pro Preview、Gemini 3.6 Flash、Gemini 3.5 Flash-Lite |
| DeepSeek | 2 | DeepSeek V4 Pro、DeepSeek V4 Flash |
| Alibaba Cloud | 3 | Qwen3.7 Max、Qwen3.7 Plus、Qwen3.6 Flash |
| Meta | 2 | Llama 4 Scout、Llama 4 Maverick |
| xAI | 2 | Grok 4.5、Grok Build 0.1 |
| Mistral AI | 7 | Mistral Medium 3.5、Mistral Small 4、Mistral Large 3、Ministral 3 14B、Ministral 3 8B、Ministral 3 3B、Codestral 25.08 |
| Moonshot AI | 1 | Kimi K3 |
| Zhipu AI | 2 | GLM-5.2、GLM-5V-Turbo |

## 字段级目录记录

表中来源 ID 均对应下方“官方来源登记”。`—` 表示官方页面未提供该项，不作推断。

### OpenAI

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GPT-5.6 Sol | `gpt-5.6-sol` | alias `gpt-5.6` | gpt-5.6-sol | stable / stable | — | openai-model-catalog、openai-gpt-5-6-sol、openai-gpt-5-6-compare | 官方当前推荐 GPT-5.6 旗舰档 |
| GPT-5.6 Terra | `gpt-5.6-terra` | — | gpt-5.6-terra | stable / stable | — | openai-model-catalog、openai-gpt-5-6-sol、openai-gpt-5-6-compare | 官方当前 GPT-5.6 均衡档 |
| GPT-5.6 Luna | `gpt-5.6-luna` | — | gpt-5.6-luna | stable / stable | — | openai-model-catalog、openai-gpt-5-6-sol、openai-gpt-5-6-compare | 官方当前 GPT-5.6 低成本档 |
| GPT-5.3-Codex | `gpt-5.3-codex` | — | gpt-5.3-codex | stable / stable | — | openai-gpt-5-3-codex、openai-model-catalog | 官方当前 Codex 专用模型 |
| gpt-oss-120b | `gpt-oss-120b` | — | gpt-oss-120b | open-weight / stable | — | openai-gpt-oss-120b、openai-model-catalog | 官方当前大型开放权重档 |
| gpt-oss-20b | `gpt-oss-20b` | — | gpt-oss-20b | open-weight / stable | — | openai-gpt-oss-20b、openai-model-catalog | 官方当前低延迟开放权重档 |

当前推荐：GPT-5.6 Sol。当前稳定：GPT-5.6 Sol/Terra/Luna、GPT-5.3-Codex。当前开放权重：gpt-oss-120b/20b。GPT-4o、GPT-4.1、o3、o4-mini 等旧代不进入主目录；官方弃用证据见 `openai-deprecations`。

### Anthropic

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Sonnet 5 | `claude-sonnet-5` | — | claude-sonnet-5 | stable / stable | 2026-06-30 | anthropic-sonnet-5、anthropic-sonnet-5-release、anthropic-model-overview、anthropic-model-ids、anthropic-pricing | 当前 Sonnet 档 |
| Claude Opus 4.8 | `claude-opus-4-8` | — | claude-opus-4-8 | stable / stable | 2026-05-28 | anthropic-opus-4-8-release、anthropic-model-overview、anthropic-model-ids、anthropic-pricing | 当前 Opus 档 |
| Claude Haiku 4.5 | `claude-haiku-4-5-20251001` | alias `claude-haiku-4-5`；snapshot 同 fixed ID | claude-haiku-4-5 | stable / stable | 2025-10-15 | anthropic-haiku-4-5-release、anthropic-model-overview、anthropic-model-ids、anthropic-pricing | 当前 Haiku 档 |

当前推荐/稳定：Sonnet 5、Opus 4.8、Haiku 4.5。当前开放权重：无。Sonnet 4.x、Opus 4.7 及更早版本、Haiku 3.x 不进入主目录；弃用/退役证据见 `anthropic-deprecations`。

### Google

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gemini 3.1 Pro Preview | `gemini-3.1-pro-preview` | compatibility alias `gemini-pro-latest` | gemini-3.1-pro-preview | preview / preview | 2026-02-19 | google-gemini-3、google-pricing、google-changelog | 当前 Pro 产品线仍可用的最新 Preview |
| Gemini 3.6 Flash | `gemini-3.6-flash` | — | gemini-3.6-flash | stable / stable | — | google-latest-models、google-gemini-3-6-flash、google-pricing | 最新稳定 Flash，替代 3.5 Flash |
| Gemini 3.5 Flash-Lite | `gemini-3.5-flash-lite` | — | gemini-3.5-flash-lite | stable / stable | — | google-latest-models、google-gemini-3-5-flash-lite、google-pricing | 最新稳定 Flash-Lite，替代 3.1 Flash-Lite |

Gemini 3.1 Pro 必须显示“预览版”，不得显示 Stable/GA。Gemini 3.5 Flash、Gemini 3.1 Flash-Lite、Gemini 3 Flash Preview 与 Gemini 2.x 不进入主目录；替换/关闭关系见 `google-changelog` 与 `google-deprecations`。

### DeepSeek

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DeepSeek V4 Pro | `deepseek-v4-pro` | — | deepseek-v4-pro | preview / preview | 2026-04-24 | deepseek-v4-release、deepseek-v4-pricing、deepseek-changelog | 当前 V4 高性能开放权重档；开放状态由独立字段记录 |
| DeepSeek V4 Flash | `deepseek-v4-flash` | deprecated compatibility aliases `deepseek-chat`、`deepseek-reasoner` | deepseek-v4-flash | preview / preview | 2026-04-24 | deepseek-v4-release、deepseek-v4-pricing、deepseek-changelog | 当前 V4 高吞吐开放权重档；开放状态由独立字段记录 |

DeepSeek V3、R1、`deepseek-chat`、`deepseek-reasoner` 不生成独立条目；兼容 alias 迁移信息见 `deepseek-changelog`。

### Alibaba Cloud / Qwen

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Qwen3.7 Max | `qwen3.7-max` | snapshot `qwen3.7-max-2026-06-08` | qwen3.7-max | stable / stable | — | alibaba-models、alibaba-overview、alibaba-pricing | 当前旗舰 Max 档；mutable ID 的发布日期未单独标注 |
| Qwen3.7 Plus | `qwen3.7-plus` | snapshot `qwen3.7-plus-2026-05-26` | qwen3.7-plus | stable / stable | 2026-05-26 | alibaba-models、alibaba-overview、alibaba-pricing、alibaba-vision | 当前 Plus 档 |
| Qwen3.6 Flash | `qwen3.6-flash` | snapshot `qwen3.6-flash-2026-04-16` | qwen3.6-flash | stable / stable | 2026-04-16 | alibaba-models、alibaba-overview、alibaba-pricing、alibaba-vision | 当前 Flash 档 |

Qwen3.5 系列、Qwen3 Max、旧 Qwen Coder/VL 不进入主目录。日期快照只保存在 `snapshotIds`，不生成页面。当前数据保存全球部署人民币原价：Max 为输入 ¥12 / 输出 ¥36；Plus 基础分段为 ¥2 / ¥8，超过 256K 输入后为 ¥6 / ¥24；Flash 基础分段为 ¥1.2 / ¥7.2，超过 256K 输入后为 ¥4.8 / ¥28.8，单位均为每百万 tokens。Batch 基础分段按官方 50% 规则保存；不采用限时 Token Plan 折扣替代标准价，也不换算美元。

### Meta

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Llama 4 Scout | `Llama-4-Scout-17B-16E-Instruct` | — | llama-4-scout | open-weight / stable | 2025-04-05 | meta-llama-models、meta-llama-4-release | 当前 Scout 开放权重档 |
| Llama 4 Maverick | `Llama-4-Maverick-17B-128E-Instruct` | — | llama-4-maverick | open-weight / stable | 2025-04-05 | meta-llama-models、meta-llama-4-release | 当前 Maverick 开放权重档 |

Llama 3.x 不进入主目录。Meta 未提供统一官方托管 token 标准价，价格状态为不适用，不使用第三方平台价格。

### xAI

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Grok 4.5 | `grok-4.5` | alias `grok-4.5-latest` | grok-4.5 | stable / stable | 2026-07-08 | xai-grok-4-5、xai-pricing、xai-release-notes | 当前 Grok 通用/编程档 |
| Grok Build 0.1 | `grok-build-0.1` | alias `grok-build-latest`；兼容 IDs 仅作别名记录 | grok-build-0-1 | preview / preview | 2026-05-19 | xai-grok-build、xai-pricing、xai-release-notes | 当前早期访问编码产品线 |

Grok 4.3、Grok 4.20、Grok 3 不进入主目录。`grok-build-latest` 不单独建页。

### Mistral AI

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mistral Medium 3.5 | `mistral-medium-3-5` | — | mistral-medium-3-5 | open-weight / stable | 2026-04-28 | mistral-medium-3-5、mistral-selection-guide、mistral-pricing | 当前 Medium 档 |
| Mistral Small 4 | `mistral-small-2603` | — | mistral-small-4 | open-weight / stable | 2026-03 | mistral-model-overview、mistral-selection-guide、mistral-pricing | 当前 Small 档 |
| Mistral Large 3 | `mistral-large-2512` | — | mistral-large-3 | open-weight / stable | 2025-12 | mistral-model-overview、mistral-selection-guide、mistral-pricing | 当前 Large 开放权重档 |
| Ministral 3 14B | `ministral-14b-2512` | — | ministral-3-14b | open-weight / stable | 2025-12 | mistral-model-overview、mistral-selection-guide、mistral-pricing | 当前 14B 边缘档 |
| Ministral 3 8B | `ministral-8b-2512` | — | ministral-3-8b | open-weight / stable | 2025-12 | mistral-model-overview、mistral-selection-guide、mistral-pricing | 当前 8B 边缘档 |
| Ministral 3 3B | `ministral-3b-2512` | — | ministral-3-3b | open-weight / stable | 2025-12 | mistral-model-overview、mistral-selection-guide、mistral-pricing | 当前 3B 边缘档 |
| Codestral 25.08 | `codestral-2508` | — | codestral-25-08 | stable / stable | 2025-07 | mistral-model-overview、mistral-known-limitations、mistral-pricing | 当前 Codestral 代码档 |

Codestral 25.01、Mistral Medium 3.1、Mistral Small 3.x、Mixtral 与旧 Ministral 不进入主目录；Legacy 证据见 `mistral-model-overview`。

### Moonshot AI

Kimi K3 已由 Moonshot 官网于 2026-07-16 确认发布并标注“现已可用”。官网同时确认 2.8 万亿参数、原生多模态、1M token 上下文，以及长程编程、知识工作和深度推理定位。该模型以 `stable / official-product` 进入当前目录并生成详情页、sitemap URL、ItemList 条目和搜索结果；公开 API model ID、API 价格、最大输出、API 工具能力与知识截止日期维持 `unpublished`，不作推断。Kimi K2/K2.5/K2.6 属于旧代，不回填主目录。

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kimi K3 | 官方尚未公开 | — | kimi-k3 | stable / official-product | 2026-07-16 | moonshot-kimi-k3 / API 价格未公开 / moonshot-kimi-k3 | 当前旗舰产品；网页可用，API ID 不作为收录前置条件 |

### Zhipu AI

| displayName | officialModelId | aliases / snapshots | productLine | lifecycle / channel | releaseDate | model / pricing / release | inclusionReason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GLM-5.2 | `glm-5.2` | — | glm-5-2 | stable / stable | — | zhipu-glm-5-2、zhipu-model-overview、zhipu-thinking | 当前文本/编码旗舰 |
| GLM-5V-Turbo | `glm-5v-turbo` | — | glm-5v-turbo | stable / stable | — | zhipu-glm-5v-turbo、zhipu-model-overview、zhipu-thinking | 当前多模态 GLM 档 |

GLM-5.1、GLM-5-Turbo 与 GLM-4.x 不进入主目录。

## 排除、归档与 alias 合并记录

这些记录保留在 `archivedAiModels` 或本报告中，但 `wasPublished` 均为 `false`，因此不需要生产重定向。

| excluded entry | exclusionReason | replacementModel | official lifecycle/replacement source | wasPublished |
| --- | --- | --- | --- | --- |
| GPT-4o | Deprecated/旧代 | GPT-5.6 Sol | openai-deprecations | false |
| Claude Sonnet 4 | Retired | Claude Sonnet 5 | anthropic-deprecations | false |
| `deepseek-chat` / `deepseek-reasoner` | 兼容 alias，不是独立当前模型 | DeepSeek V4 Flash | deepseek-changelog | false |
| Gemini 3.5 Flash | 同定位已有新稳定版 | Gemini 3.6 Flash | google-latest-models、google-changelog | false |
| Gemini 3.1 Flash-Lite | 同定位已有新稳定版 | Gemini 3.5 Flash-Lite | google-latest-models、google-changelog | false |
| Qwen3.5 Omni Plus | 上一代 Qwen 产品线 | Qwen3.7 Plus（仅作主目录入口，不声称等价替代） | alibaba-models | false |
| Grok 4.3 | 同定位已有新版本 | Grok 4.5 | xai-grok-4-5、xai-pricing | false |
| Codestral 25.01 | Legacy | Codestral 25.08 | mistral-model-overview | false |
| Kimi K2.5 / Kimi K2 Instruct | Kimi K3 已成为最新代 | Kimi K3（产品目录替代，不声称 API 兼容） | moonshot-kimi-k3 | false |
| GLM-5-Turbo | 同定位不再作为最新主目录条目 | GLM-5.2 | zhipu-glm-5-2、zhipu-model-overview | false |

## 官方来源登记

所有来源首次登记日期为 `2026-07-22`，最新人工复核日期为 `2026-08-05`。页面未标注发布时间/更新时间时记为“未标注”；最新页面标题、最终 URL 和复核备注以 `src/lib/model-sources.mjs` 的机器可读记录为准。

| sourceId | 官方来源标题 | URL | 官方发布/更新 | 交叉核对 |
| --- | --- | --- | --- | --- |
| openai-model-catalog | Models \| OpenAI API | https://developers.openai.com/api/docs/models | 当前目录 | 是 |
| openai-gpt-5-6-sol | GPT-5.6 Sol Model | https://developers.openai.com/api/docs/models/gpt-5.6-sol | 未标注 | 是 |
| openai-gpt-5-6-compare | Compare models | https://developers.openai.com/api/docs/models/compare | 未标注 | 是 |
| openai-gpt-5-3-codex | GPT-5.3-Codex Model | https://developers.openai.com/api/docs/models/gpt-5.3-codex | 未标注 | 是 |
| openai-gpt-oss-120b | gpt-oss-120b Model | https://developers.openai.com/api/docs/models/gpt-oss-120b | 未标注 | 是 |
| openai-gpt-oss-20b | gpt-oss-20b Model | https://developers.openai.com/api/docs/models/gpt-oss-20b | 未标注 | 是 |
| openai-deprecations | Deprecations | https://developers.openai.com/api/docs/deprecations | 当前弃用表 | 是 |
| anthropic-model-overview | Models overview | https://docs.anthropic.com/en/docs/about-claude/models/overview | 当前目录 | 是 |
| anthropic-sonnet-5 | What's new in Claude Sonnet 5 | https://docs.anthropic.com/en/docs/about-claude/models/whats-new-sonnet-5 | 当前 | 是 |
| anthropic-sonnet-5-release | Introducing Claude Sonnet 5 | https://www.anthropic.com/news/claude-sonnet-5 | 2026-06-30 | 是 |
| anthropic-opus-4-8-release | Introducing Claude Opus 4.8 | https://www.anthropic.com/news/claude-opus-4-8 | 2026-05-28 | 是 |
| anthropic-haiku-4-5-release | Introducing Claude Haiku 4.5 | https://www.anthropic.com/news/claude-haiku-4-5 | 2025-10-15 | 是 |
| anthropic-model-ids | Model IDs and versioning | https://docs.anthropic.com/en/docs/about-claude/models/model-ids-and-versions | 当前 | 是 |
| anthropic-pricing | Pricing | https://docs.anthropic.com/en/docs/about-claude/pricing | 当前 | 是 |
| anthropic-deprecations | Model deprecations | https://docs.anthropic.com/en/docs/about-claude/model-deprecations | 当前 | 是 |
| google-latest-models | Latest Gemini models | https://ai.google.dev/gemini-api/docs/latest-model | 2026-07-21 | 是 |
| google-gemini-3 | Gemini 3 Developer Guide | https://ai.google.dev/gemini-api/docs/gemini-3 | 2026-07 | 是 |
| google-gemini-3-6-flash | Gemini 3.6 Flash | https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash | 2026-07-21 | 是 |
| google-gemini-3-5-flash-lite | Gemini 3.5 Flash-Lite | https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite | 2026-07-21 | 是 |
| google-pricing | Gemini Developer API pricing | https://ai.google.dev/gemini-api/docs/pricing | 当前 | 是 |
| google-changelog | Gemini API release notes | https://ai.google.dev/gemini-api/docs/changelog | 2026-07 | 是 |
| google-deprecations | Gemini deprecations | https://ai.google.dev/gemini-api/docs/deprecations | 当前 | 是 |
| deepseek-v4-release | DeepSeek V4 Preview Release | https://api-docs.deepseek.com/news/news260424/ | 2026-04-24 | 是 |
| deepseek-v4-pricing | Models & Pricing | https://api-docs.deepseek.com/quick_start/pricing | 当前 | 是 |
| deepseek-changelog | Change Log | https://api-docs.deepseek.com/updates | 2026-04-24 后持续更新 | 是 |
| alibaba-models | 选择模型 | https://help.aliyun.com/zh/model-studio/models | 当前 | 是 |
| alibaba-overview | Model Studio overview | https://help.aliyun.com/en/model-studio/what-is-model-studio | 2026-07 | 是 |
| alibaba-pricing | 模型调用计费 | https://help.aliyun.com/zh/model-studio/model-pricing | 当前 | 是 |
| alibaba-vision | 视觉理解模型 | https://help.aliyun.com/zh/model-studio/vision-model/ | 当前 | 是 |
| meta-llama-4-release | The Llama 4 herd | https://ai.meta.com/blog/llama-4-multimodal-intelligence/ | 2025-04-05 | 是 |
| meta-llama-models | meta-llama/llama-models | https://github.com/meta-llama/llama-models | 当前仓库 | 是 |
| xai-grok-4-5 | Grok 4.5 | https://docs.x.ai/developers/models/grok-4.5 | 2026-07 | 是 |
| xai-grok-build | Grok Build 0.1 | https://docs.x.ai/developers/models/grok-build-0.1 | 2026-05 | 是 |
| xai-pricing | Pricing | https://docs.x.ai/developers/pricing | 2026-07 | 是 |
| xai-release-notes | Release Notes | https://docs.x.ai/developers/release-notes | 2026-07 | 是 |
| mistral-model-overview | Models Overview | https://docs.mistral.ai/models/overview | 当前 | 是 |
| mistral-selection-guide | Model Selection Guide | https://docs.mistral.ai/models/model-selection-guide | 当前 | 是 |
| mistral-known-limitations | Known limitations | https://docs.mistral.ai/resources/known-limitations | 当前 | 是 |
| mistral-pricing | Mistral pricing | https://mistral.ai/pricing | 当前 | 是 |
| moonshot-kimi-k3 | Kimi K3 \| Moonshot AI | https://www.moonshot.cn/ | 2026-07-16 | 否，产品发布、可用性、参数规模、原生多模态与上下文来自同一官方页面；API 字段保持未公开 |
| zhipu-model-overview | 模型概览 | https://docs.bigmodel.cn/cn/guide/start/model-overview | 当前 | 是 |
| zhipu-glm-5-2 | GLM-5.2 | https://docs.bigmodel.cn/cn/guide/models/text/glm-5.2 | 当前 | 是 |
| zhipu-glm-5v-turbo | GLM-5V-Turbo | https://open.bigmodel.cn/ | 当前 | 是 |
| zhipu-thinking | 深度思考 | https://docs.bigmodel.cn/cn/guide/capabilities/thinking | 当前 | 是 |

## 审计周期与结论

- 模型列表、价格、弃用信息：每 7 天复核。
- 上下文与最大输出：每 14 天复核。
- 知识截止与官方基准：每 30 天复核。
- 精确字段必须同时具有 `sourceId` 与 `verifiedAt`；离线审计脚本只报告问题，不自动覆盖人工确认数据。
- 官方基准只可来自模型卡、系统卡、技术报告或正式发布文章，并明确标注厂商测试条件不构成统一排行榜。

## 2026-10-09 逐字段官方正文复核

本轮当前目录34个模型、10个厂商、20个家族、34个详情和35个模型sitemap URL。34条均有本次复核结论，不等于所有字段都核实成功。模型级日期不传播到未重新确认的字段；未知值保留null及状态。收尾复审后的已核实字段560、官方未公开356、待复核91；有标准输入/输出价格28个、API确认可用29个。字段统计不包括pricing的每个嵌套数值；完整生成结果见同目录生成审计报告。

所有下表访问日期为2026-10-09。只列成功读取的正文证据；官方未显示更新时间的记录为null，不用访问日期替代。字段实际sourceId、核查方法和日期由版本化数据保留；来源注册表共有109条，其中61条登记本次成功核查，两条Muse1.3来源本次待复核，其余是历史记录。

| 厂商／官方正文标题与入口 | 当次核实／修正 | 保留限制或未知 | 方法／官方日期 |
| --- | --- | --- | --- |
| OpenAI [模型文档](https://developers.openai.com/api/docs/models/gpt-6.1-sol)、[价格](https://developers.openai.com/api/docs/pricing)、[Changelog](https://developers.openai.com/api/docs/changelog) | GPT-6三型号精确上下文、输出、知识截止、推理等级、工具支持及Standard/Batch/Flex/Fast分层；Sol发布为9月29日 | 地区驻留另加10%，工具通过Responses API；Luna的Chat函数调用限制不能丢失 | cross-checked；发布Astra9月3日、Sol9月29日、Luna9月22日；模型页更新时间未标 |
| OpenAI [gpt-oss model card](https://openai.com/index/gpt-oss-model-card/) | 117B/21B总参数与5.1B/3.6B激活参数；131072限制、Apache2、native工具及微调 | 不因权重模型ID确认OpenAI托管API、FileSearch、ComputerUse、Batch或缓存 | manual；保留官方已明确日期，不刷新未确认能力 |
| Anthropic [Fable](https://platform.claude.com/docs/en/models/fable-5-1/overview)、[Mythos](https://platform.claude.com/docs/en/models/mythos-5-1/overview)、[价格](https://platform.claude.com/docs/en/about-claude/pricing)及各5.5专属卡 | 五型号上下文、输出、知识截止、adaptive模式和默认档；标准/缓存读写/Batch及Haiku长上下文、Opus Priority | Mythos组织验证门槛；默认档不当作完整effort列表；不输出统一排行榜 | cross-checked；Fable/Mythos9月1日，Opus9月22日，Sonnet9月28日，Haiku10月7日 |
| Google [3.8 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash)、[Pro](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview)、[Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite)、[价格](https://ai.google.dev/gemini-api/docs/pricing)、[更新](https://ai.google.dev/gemini-api/docs/changelog) | 1048576上下文/65536输出、模态、thinking等级；Flash实际9月2日发布；入门价截至12月31日与2027常规价分开，Batch/Priority/Pro长上下文独立 | Preview与GA分开；FileSearch和ComputerUse按型号/渠道限制，不套通用值 | cross-checked；Flash9月2日、Lite7月21日、Pro2月19日 |
| DeepSeek [Lists Models](https://api-docs.deepseek.com/api/list-models)、[价格](https://api-docs.deepseek.com/quick_start/pricing)、[Changelog](https://api-docs.deepseek.com/updates) | Pro与V4.1 Flash的1048576上下文、393216最大输出、low/high/max与高峰/非高峰价分开；Pro为当前GA | 数字来自官方API文档，不声称调用了实际账户API；默认输出不代替最大输出；未推算Batch | cross-checked；Pro GA8月13日；0813版本不是已确认snapshot调用ID |
| Alibaba [Max](https://help.aliyun.com/en/model-studio/qwen3-8-max)、[Flash](https://help.aliyun.com/en/model-studio/qwen3-8-flash)、[Plus](https://help.aliyun.com/zh/model-studio/qwen3-7-plus)、[价格](https://help.aliyun.com/zh/model-studio/model-pricing)、[思考](https://help.aliyun.com/zh/model-studio/deep-thinking) | 三型号1000000上下文/131072最终输出；所有记录地区CNY原价；显式缓存创建/命中、Batch File与Chat、Plus长档分开 | Batch只北京mutable ID，快照不支持；联网及StructuredOutput区域限制；Plus东京两官方页冲突为needs-review；香港价格未知；快照日不等于正式发布日期 | 模型/价格cross-checked；思考指南manual；页面未显示更新时间 |
| Meta [Llama4 MODEL_CARD](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md)、[SKU](https://github.com/meta-llama/llama-models/blob/main/models/sku_types.py) | Scout/Maverick总109B/400B、激活17B、专家16/128分离；download Core ID不是托管API ID；上下文10M/1M；本地硬件按精度限制 | Maverick最低硬件未确认；未据仓库推断统一托管API价 | cross-checked；Llama发布2025年4月5日，知识截止2024年8月 |
| xAI [Grok4.7](https://docs.x.ai/developers/models/grok-4.7)、[Build](https://docs.x.ai/developers/models/grok-build-0.1)、[价格](https://docs.x.ai/developers/pricing) | 500000/256000上下文，标准/缓存/长档价格，官方Build别名与effort；两型号Batch明确不支持 | >200K与≥200K官方边界表述冲突，精确200K待确认；US端点附加费与全球默认分开；最大输出待复核 | cross-checked；价格页9月29日更新 |
| Mistral [API pricing](https://docs.mistral.ai/inference/pricing)、[Large4](https://docs.mistral.ai/models/mistral-large)、[Changelog](https://docs.mistral.ai/resources/changelogs)及七个GA专属卡 | GA标准/缓存价、API ID、日期和上下文；Large4原价1.36/0.14/4.18，限时0.68/0.07/2.09独立 | Large4权重coming soon，不显示已可下载；两周促销不捏造结束时刻；支持Batch不等于已确认各型号Batch单价；Codestral开放状态待复核 | cross-checked价格；GA专属卡manual；Large4于10月6日Preview |
| Moonshot [Kimi-K3官方仓库](https://github.com/MoonshotAI/Kimi-K3) | API ID kimi-k3、1048576上下文、2.8T/104B、原生多模态、开放权重/KimiK3License、always-on与low/high/max | API价格、最大输出、知识截止未读到明确依据，needs-review，不写“官方没有公布” | manual；保留旧已确认产品发布日期，不把仓库访问日当发布日 |
| Zhipu [GLM5.3](https://docs.bigmodel.cn/cn/guide/models/text/glm-5.3.md)、[Flash/FlashX](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash.md)、[价格](https://docs.bigmodel.cn/cn/guide/start/pricing.md)、[发布](https://docs.bigmodel.cn/cn/update/new-releases.md) | 官方Markdown可读；1M/128K保持原标示，不推算精确整数；8/2/28与0.8/0.23/2.8 CNY标准/缓存价；always-on及low/high/max | FlashX是不同单价的独立ID，不作为Flash别名；Batch型号未确认；限时免费存储不作永久0价，CodingPlan积分不作API折扣 | cross-checked；5.3发布8月19日、Flash8月26日；网页更新时间未标 |

### 本次无法核实的Muse Spark 1.3

[产品页](https://ai.meta.com/models/muse-spark/)和登记事件入口本次读取受限/跳回首页，未取得可复核1.3正文。撤回此前registry note声称的本次成功核查及9月2日发布依据，两个来源verificationStatus=needs-review、verifiedAt=null、accessedAt=2026-10-09。当前目录名称/slug保留已确认目录输入；API可用性、ID、价格、模态、上下文、发布日期、开放状态等均null+needs-review。不能用历史1.1卡填1.3；该项是上线前需要明确接受或另行人工补证的风险。

### 数字与价格表达边界

- GLM官方缩写作为`officialDisplayValue`带来源/日期/方法展示；精确value仍null，不能作为精确上下文排序依据。
- 价格新增必要conditions/variants与显式缓存类型，不改变页面版式；各档保留自己的币种、地区、sourceId、核查日。未知单价不显示0，也不显示成“已核实”。
- 历史完整目录和来源表保留便于追溯，但不能拿历史“均已核查”推断本次全部来源重新可达。Task5实际网络结果另外登记。

### 收尾独立复审（2026-10-09）

- Muse Spark 1.3 的全部事实字段（含此前未覆盖的本地部署与不适用字段）统一撤回为 null/needs-review；不从旧版本继承能力，目录名称/slug仍保留已确认输入。
- [xAI Build模型页](https://docs.x.ai/developers/models/grok-build-0.1)确认us-east-1/us-west-2集群；[价格页](https://docs.x.ai/developers/pricing)所列专用us.api.x.ai端点资格只涉及Grok4.7/4.6，不能因集群字段把10%端点附加费套在Build上。两者分别记录，不推导地区价。
- Haiku/Qwen长上下文档中的缓存创建、显式缓存和Batch嵌套价格均在详情页展示；不只显示标准实时input/output。
- 价格筛选按USD/CNY区分，排序在同币种及计费单位内进行；不把人民币价格与美元价格直接排序或做汇率换算。
- 官方GitHub来源只接受精确github.com主机及已允许的厂商组织，拒绝同后缀域名、gist和范围外组织；只接受HTTPS。历史人工记录与当次访问结果继续分开。

## 2026-10-09 字段与受限来源二次复核（较上节更新）

上节 560 已核实／356 官方未公开／91 待复核／109 来源是本日上一轮快照，保留用于追溯，不是二次复核后的最终数值。

二次复核最终为：**34 模型、10 厂商、34 详情、35 模型 sitemap URL；645 已核实字段、276 官方未公开字段、86 待复核字段、279 超期字段、147 来源记录**。28 个标准输入／输出价格完整模型与 29 个已确认 API 模型不变；本轮不修改价格或目录。原 91 待复核中 13 项有新结论，另谨慎增加 8 项证据冲突／不足记录，净减 5 项；414 超期字段减少 135 项，未批量刷新剩余未知日期。

原 40 条受限来源全部重试：14 条 HTTP 恢复，23 条由网页通道读到正文，3 条仍无有效正文（Muse 1.3 两条、Moonshot 旧 help-center 一条）。最终 147 条来源普通 HTTP 结果为 110 可读、37 仍需网络复核，17 条发生跳转；不能把网页成功记成 HTTP 200。来源标题／最终 URL／访问日期／核查方法在 registry 中保留，未用访问日期伪造官方更新时间。

本轮明确的平台限制与冲突包括：Llama 权重不证明 native 托管工具；DeepSeek Responses 内置工具限制不等同外部 Agent 能力；Mistral 工具仅 Agents/Conversations；Small 4 激活参数口径冲突；Google Pro Computer Use 支持表口径冲突；Kimi 百炼网关不能覆写原生 API；Grok 无独立文本输出上限不填写虚构整数。Muse 1.3 保持全部事实待复核，不从 1.1 继承。

完整逐厂商结论、原 40 条重试清单、剩余 86／279 项的原因、验证及浏览器限制见 [字段与来源二次复核报告](model-field-follow-up-2026-10-09.md)。生成报告已使用 [本轮 HTTP 快照](model-field-follow-up-source-access-2026-10-09.json) 更新。本轮仅本地数据／来源／测试／审计文档回填，未提交、推送或部署。
