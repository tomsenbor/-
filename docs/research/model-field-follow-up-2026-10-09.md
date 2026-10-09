# 模型字段与受限官方来源二次复核

复核日期：2026-10-09（Asia/Shanghai）。状态：本轮证据核查、回填和本地验证已结束；未取得充分证据的字段与访问失败继续保留，未宣称全部清零。

## 授权与基线

本轮承接全站维护计划的 Task 4/5，仅进一步核查字段和官方来源；不继续 Task 10。允许有证据的数据、来源注册表、专项测试和审计文档修正。不改目录、slug、UI、路由、依赖或部署配置，不暂存、提交、推送、部署或调用付费模型 API。

- 现有目录：34 模型、10 厂商、34 详情页。
- 原字段状态：已核实 560、官方未公开 356、待复核 91。
- 字段级超期：414；与待复核集合有交集，不能简单相加。
- 上一轮普通 HTTP 审计：69/109 来源正文可读，40 本次访问需复核。
- Git 基线：保留 32 个 tracked 修改、14 个新增候选和原有 tmp 文件；本轮以这些内容为输入，不回退或覆盖。

## 执行步骤与记录约束

1. 从当前数据动态提取每个待复核/超期字段、引用来源，以及原 40 个失败来源。
2. 并行读取官方正文：OpenAI 由主代理核查，其余按厂商分组只读研究。
3. 每个结论记录具体型号、字段、值或未知状态、来源 ID/URL、页面标题、真实访问日期和正文依据。不能将功能导航、一般价格政策或旧版本说明外推给当前型号。
4. 对证据支持的修正先写失败测试，再最小回填。无可靠证据的字段不批量更新 verifiedAt，保留待复核与超期提醒。
5. 来源网络可访问、通过文档工具读取正文、以及人工确认事实分别记录；不得将 web 读取成功伪写为 Node HTTP 200。
6. 重新运行三个审计脚本、全量测试、Lint、Build、差异检查；输出前后数量及每个剩余问题的原因。

Ruling：继续在已有未提交候选上进行窄范围字段复核，不创建不包含候选改动的新 worktree；仅主代理写共享数据，研究代理不写文件。原因是复核对象就是当前候选；错误成本是覆盖已有改动风险，通过逐组最小补丁、基线和最终差异核对控制。

Ruling：官方正文没有提及某参数或能力，不证明它“官方未公开”或“不支持”；没有明确否定/未公布说明时保留 needs-review，不能为清零告警刷新日期。当前目录不因网络访问失败自动删改。

## 结果与统计口径

| 指标 | 本轮输入 | 本轮输出 | 变化 |
| --- | ---: | ---: | ---: |
| 当前模型／厂商／详情路由 | 34／10／34 | 34／10／34 | 不变 |
| 已核实字段 | 560 | 645 | +85 |
| 官方未公开字段（含 unpublished） | 356 | 276 | -80 |
| 待复核字段 | 91 | 86 | -5 |
| 超期字段 | 414 | 279 | -135 |
| 官方来源注册记录 | 109 | 147 | +38 |
| 标准输入／输出价格完整模型 | 28 | 28 | 不变 |
| API 确认可用模型 | 29 | 29 | 不变 |
| 开放权重模型 | 12 | 13 | DeepSeek V4.1 Flash 由官方发布文明确确认 |

字段状态统计采用 `getModelDataStats`，不把每个嵌套价格数字再计入一次。新鲜度检查实际扫描 1,032 个字段，结构错误为 0。模型级过期为 0 不等于字段级过期为 0：仍有 279 项字段超期。

原 91 项待复核中，13 项得到新结论；另有 8 项由于证据不足或冲突被谨慎降级为待复核，因此净减少 5 项。新增待复核包括两款 Llama 各三项工具／结构化输出能力、Mistral Small 4 激活参数、GLM-5.3-Flash 权重交付。超期与待复核是不同维度，存在交集，不能相加当成独立问题总数。

当前价格数据与二次核查区块移除后的输入逐模型对照，完全一致；厂商、slug 与路由也完全一致。本轮不扩充目录、不引入新型号、不覆盖之前的价格复核。

## 已回填的官方结论

本节所有成功正文访问日期为 **2026-10-09**。正文未给官方更新日时保留 null；发布日期是事件日期，不冒充页面更新时间。具体字段保留 `sourceId`、`verifiedAt`、`verificationMethod` 与平台／版本限制 note；来源标题、最终 URL、访问记录见 `model-sources.mjs`。

| 厂商 | 本轮确认与修正 | 主要官方正文 | 不能外推的范围 |
| --- | --- | --- | --- |
| OpenAI | gpt-oss 两型号发布日 2025-08-05、原生推理及量化权重 80GB／16GB 内存说明；Sol 美国／欧洲 API 数据驻留 | [Introducing gpt-oss](https://openai.com/index/introducing-gpt-oss/)、[Your data](https://developers.openai.com/api/docs/guides/your-data) | 内存说明不是所有框架的最低硬件；数据驻留不是用户国家清单；开放权重不是托管 API 已可调用的证据 |
| Anthropic | 五款当前型号完整 effort 等级、Structured Output、Computer Use、Code Execution；Claude API 不提供微调；当前生命周期表及四款网页产品可用性 | [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)、[Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)、[Computer use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)、[Code execution](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)、[Deprecations](https://docs.anthropic.com/en/docs/about-claude/model-deprecations) | 不把 Claude API 结论套到所有第三方托管；Mythos 不凭普通 claude.ai 产品名单确认开放使用；N/A 与最早可能退役日不是确定关闭日期 |
| Google | 三型号 Gemini API／AI Studio 微调不支持、Cloud 部署位置与 AI Studio 网页试用；Pro 知识截止 2025-01 | [Fine-tuning](https://ai.google.dev/gemini-api/docs/model-tuning)、[Gemini 3](https://ai.google.dev/gemini-api/docs/gemini-3)、[Flash Cloud 卡](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-8-flash)、[Pro Cloud 卡](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-1-pro) | 网页可用仅 AI Studio，不等同消费者 Gemini App；Enterprise Agent Platform 的部署位置不是所有 API 用户国家；Pro Computer Use 文档口径冲突继续待复核 |
| DeepSeek | Flash 开放权重与社区部署；Pro WEB 可用；两型号官方 Responses API 内置 Web／File／Computer／Code 工具不支持 | [V4.1 Flash 发布](https://api-docs.deepseek.com/zh-cn/news/news260910/)、[更新日志](https://api-docs.deepseek.com/zh-cn/updates/)、[Responses API](https://api-docs.deepseek.com/api/create-response/) | 工具 false 限官方托管内置工具，不否定外部 Agent function 调用；2k GPU 是大规模部署联系建议，不是最低硬件；较新日志保留 Pro API，不沿用旧计划填停用日期 |
| Qwen | Max／Flash／Plus 上线日分别 8月2日／8月26日／6月1日；3.8 三档 effort；三型号知识库检索、代码解释器、百炼网页试用与六区域 | [模型上下架与更新](https://help.aliyun.com/zh/model-studio/newly-released-models)、[Chat](https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions)、[知识检索](https://help.aliyun.com/zh/model-studio/file-search)、[代码解释器](https://help.aliyun.com/zh/model-studio/qwen-code-interpreter) | snapshot ID 日期不是正式上线日；代码解释器／检索限 Responses；3.8 开启思考；香港价格仍未知，不新增推算价格；Plus named effort 不从 3.8 外推 |
| Meta | Llama 权重微调与 Maverick FP8 单节点 H100 DGX 部署；撤回六项没有型号级证据的 native function/tool/structured 能力 | [Llama 4 README](https://github.com/meta-llama/llama-models/tree/main/models/llama4)、[模型卡](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md) | 权重及下载 ID 不等于托管 API ID；不把第三方推理框架能力算原生 API；不把 Scout INT4 配置套到 Maverick；Muse 1.3 不继承 1.1 参数 |
| xAI | Grok 4.7 发布日 9月21日、无独立文本输出上限、Web/Code/Collections Search 和 global/us 推理端点；Build early access 日 5月19日 | [Release Notes](https://docs.x.ai/developers/release-notes)、[Grok 4.7 guide](https://docs.x.ai/developers/grok-4-7)、[Collections Search](https://docs.x.ai/developers/tools/collections-search)、[Regional endpoints](https://docs.x.ai/developers/advanced-api-usage/regions) | 输出 value=null 加明确说明，不造数值、不用上下文顶替输出上限；US 另加 10% 不是全球标准价；Files／Collections／工具不保证全部在 US；不向 Build 继承 4.7 能力 |
| Mistral | 四型号三项 Agents 工具、Medium/Small none/high 与最小思考语义、Ministral 三种总参数、七型号本地部署、Small 权重微调及八项模态记录 | [Reasoning](https://docs.mistral.ai/studio/conversations/reasoning)、[Agent tools](https://docs.mistral.ai/studio/agents/agent-tools)、[Small 4 发布](https://mistral.ai/news/mistral-small-4/)、[Mistral 3 发布](https://mistral.ai/news/mistral-3/)、[Codestral 发布](https://mistral.ai/news/codestral-25-08/) | 工具仅 Agents/Conversations；dense 不证明激活参数等于总参数；企业 on-prem 不证明公开权重；Small 激活参数两来源冲突为 needs-review；Large4-0 与 Large4 ID 对应关系未确认 |
| Moonshot | K3 产品发布日期 7月16日、定位与网页产品可用性重新读取；仓库交叉确认身份 | [Moonshot AI](https://www.moonshot.cn/)、[Kimi-K3](https://github.com/MoonshotAI/Kimi-K3) | 具体产品字段是单页 manual；两页面交叉仅型号身份，不伪造字段 cross-checked；百炼网关 K3 价格／参数不覆写 Moonshot 原生 API 数据 |
| Zhipu | GLM-5.3 function/tool/structured 和 Flash tool 支持；Flash 权重交付改 needs-review | [GLM-5.3](https://docs.bigmodel.cn/cn/guide/models/text/glm-5.3/)、[Flash](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash)、[工具调用](https://docs.bigmodel.cn/cn/guide/capabilities/function-calling/) | 1M／128K 只保留官方显示值，不猜精确整数；Flash 被称开源不等于本轮已核实权重交付；通用 Batch 五折不证明这两个型号支持 |

修复了同日分批 `applyFieldReview` 覆盖来源清单的问题：本次记录累计同日来源和实际字段来源，未把旧字段日期更新为今日。专项测试验证每个同日字段来源都保留在 `reviewSourceIds` 与 `sources` 中。

## 原 40 个受限来源逐项重试

同一 URL 可对应两个字段用途的注册 ID，因此此处是 **40 条来源记录，不是 40 个唯一 URL**。所有记录本轮均已重试，不删除历史审计。HTTP 结果保存在 `model-field-follow-up-source-access-2026-10-09.json`；网页正文成功与 HTTP 成功分别统计。

结果：**14 条 HTTP 可读、23 条只在网页正文通道成功、3 条未取得有效正文**。后两类的普通 HTTP 失败记录不被篡改为 200。历史型号文档读到正文，不代表恢复旧型号为当前目录。

| sourceId | 官方入口／标题 | 本轮结果 |
| --- | --- | --- |
| openai-model-catalog | [Models](https://developers.openai.com/api/docs/models) | HTTP 正文可读 |
| openai-gpt-6-astra | [GPT-6 Astra](https://developers.openai.com/api/docs/models/gpt-6-astra) | HTTP 正文可读 |
| openai-gpt-6-sol | [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol) | HTTP 正文可读 |
| openai-gpt-6-1-sol | [GPT-6.1 Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol) | HTTP 正文可读 |
| openai-pricing-gpt-6-1-sol | [GPT-6.1 Sol Pricing](https://developers.openai.com/api/docs/models/gpt-6.1-sol) | HTTP 正文可读 |
| openai-gpt-6-luna | [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) | HTTP 正文可读 |
| openai-pricing-current | [Pricing](https://developers.openai.com/api/docs/pricing) | HTTP 正文可读 |
| openai-changelog | [Changelog](https://developers.openai.com/api/docs/changelog) | HTTP 正文可读 |
| openai-gpt-5-6-sol | [GPT-5.6 Sol](https://developers.openai.com/api/docs/models/gpt-5.6-sol) | HTTP 正文可读 |
| openai-gpt-5-6-compare | [Compare models](https://developers.openai.com/api/docs/models/compare) | HTTP 正文可读 |
| openai-gpt-5-3-codex | [GPT-5.3-Codex](https://developers.openai.com/api/docs/models/gpt-5.3-codex) | HTTP 正文可读 |
| openai-gpt-oss-120b | [gpt-oss-120b](https://developers.openai.com/api/docs/models/gpt-oss-120b) | HTTP 正文可读 |
| openai-gpt-oss-20b | [gpt-oss-20b](https://developers.openai.com/api/docs/models/gpt-oss-20b) | HTTP 正文可读 |
| openai-deprecations | [Deprecations](https://developers.openai.com/api/docs/deprecations) | HTTP 正文可读 |
| meta-llama-4-release | [The Llama 4 herd](https://ai.meta.com/blog/llama-4-multimodal-intelligence/) | 网页正文可读；HTTP 失败 |
| meta-muse-spark | [Introducing Muse Spark](https://ai.meta.com/blog/introducing-muse-spark-msl/) | 网页正文可读；HTTP 失败；不是 1.3 证据 |
| meta-muse-spark-1-3 | [Muse Spark 产品入口](https://ai.meta.com/models/muse-spark/) | 跳转通用 Llama 页，未取得 1.3 正文 |
| meta-muse-spark-1-3-release | [Meta events](https://ai.meta.com/events/) | 通用事件入口，未取得可核实 1.3 公告 |
| meta-muse-spark-1-1 | [Muse Spark 1.1](https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/) | 网页正文可读；HTTP 失败；不用于 1.3 |
| meta-muse-spark-1-1-release | [Muse Spark 1.1 发布](https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/) | 网页正文可读；HTTP 失败；不用于 1.3 |
| xai-grok-4-5 | [Grok 4.5](https://docs.x.ai/developers/models/grok-4.5) | 网页正文可读；HTTP 失败 |
| xai-models | [Models & Pricing](https://docs.x.ai/developers/models) | 网页正文可读；HTTP 失败 |
| xai-release-notes | [Release Notes](https://docs.x.ai/developers/release-notes) | 网页正文可读；HTTP 失败 |
| xai-pricing | [API Pricing](https://docs.x.ai/developers/pricing) | 网页正文可读；HTTP 失败 |
| xai-grok-build | [Grok Build 0.1](https://docs.x.ai/developers/models/grok-build-0.1) | 网页正文可读；HTTP 失败 |
| mistral-model-overview | [Models Overview](https://docs.mistral.ai/models) | 官方跳转后网页正文可读；HTTP 失败 |
| mistral-selection-guide | [Model Selection Guide](https://docs.mistral.ai/inference/model-selection-guide) | 网页正文可读；HTTP 失败 |
| mistral-medium-3-5 | [Mistral Medium 3.5](https://docs.mistral.ai/models/mistral-medium-3-5-26-04) | 网页正文可读；HTTP 失败 |
| mistral-large-4 | [Mistral Large 4](https://docs.mistral.ai/models/mistral-large) | 网页正文可读；HTTP 失败 |
| mistral-codestral-25-08 | [Codestral](https://docs.mistral.ai/models/codestral-25-08) | 网页正文可读；HTTP 失败 |
| mistral-known-limitations | [Known limitations](https://docs.mistral.ai/resources/known-limitations) | 网页正文可读；HTTP 失败 |
| mistral-pricing | [API pricing](https://docs.mistral.ai/inference/pricing) | 网页正文可读；HTTP 失败 |
| moonshot-kimi-k3-current | [kimi-help-center Agent 文档](https://github.com/MoonshotAI/kimi-help-center/blob/master/en-US/agent/overview.md) | 网页读取失败；本轮普通 HTTP 返回 404 |
| mistral-small-4 | [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | 网页正文可读；HTTP 失败 |
| mistral-large-3 | [Mistral Large 3](https://docs.mistral.ai/models/mistral-large-3-25-12) | 网页正文可读；HTTP 失败 |
| mistral-ministral-3-14b | [Ministral 3 14B](https://docs.mistral.ai/models/ministral-3-14b-25-12) | 网页正文可读；HTTP 失败 |
| mistral-ministral-3-8b | [Ministral 3 8B](https://docs.mistral.ai/models/ministral-3-8b-25-12) | 网页正文可读；HTTP 失败 |
| mistral-ministral-3-3b | [Ministral 3 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12) | 网页正文可读；HTTP 失败 |
| mistral-changelog | [Changelog](https://docs.mistral.ai/resources/changelogs) | 网页正文可读；HTTP 失败 |
| xai-grok-4-7 | [Grok 4.7](https://docs.x.ai/developers/models/grok-4.7) | 网页正文可读；HTTP 失败 |

最终全部 **147** 条来源的普通 HTTP 审计：110 条可访问且正文可读、17 条发生跳转、37 条仍需网络／人工复核。17 条跳转不是独立于可达／失败的第三组，不与其相加。38 条新增来源用于字段级证据，部分同样受普通 HTTP 通道限制；不能把原 40 条问题减少到 3 条，描述成全 registry 只剩 3 条 HTTP 失败。

来源注册表 145 条保留历史人工记录，其中 105 条本次成功核查登记为 2026-10-09；Muse 1.3 两条仍为 needs-review。历史人工记录不等于本轮 HTTP 成功，也不等于所有使用该页的字段都刚刚核实。

## 剩余字段：已尝试，未取得充分证据

| 厂商 | 待复核 | 超期 | 主要后续问题 |
| --- | ---: | ---: | --- |
| OpenAI | 10 | 26 | gpt-oss 托管 API、Batch、缓存、File Search、Computer Use；闭源型号参数量等 |
| Anthropic | 0 | 26 | File Search、模型许可证、参数量、服务地区等历史未知记录 |
| Google | 1 | 20 | Pro Computer Use 平台冲突；Flash/Lite 知识截止、权重、许可证、参数量 |
| DeepSeek | 2 | 17 | Batch；Pro 0813 与初始 Preview 权重／1.6T／49B 的版本对应性；地区实际定义 |
| Qwen | 1 | 22 | Plus effort；闭源／权重交付、知识截止、许可证、Computer Use 等 |
| Meta | 43 | 24 | Muse 1.3 的 31 项待复核；Llama native 工具／API ID／托管价格与服务范围 |
| Mistral | 17 | 87 | 独立最大输出、Large4 reasoning ID、Small 激活参数冲突、Ministral 激活参数、Codestral 权重／许可证等 |
| xAI | 1 | 23 | Build 最大输出；两型号参数量、知识截止、权重等，不能向 Build 外推 4.7 能力 |
| Zhipu | 7 | 23 | 两型号精确 token 整数、Batch、Flash 开放权重交付；托管工具范围 |
| Moonshot | 4 | 11 | K3 原生 API 价格／最大输出／知识截止／输出模态，以及历史工具能力记录 |
| 合计 | 86 | 279 | 逐模型字段名称见生成的数据审计报告 |

279 项超期中：243 项历史 official-unpublished、9 项历史 unpublished、27 项历史 verified。无充分新证据，不为这些字段统一刷新日期，也不声称“官方仍未公开”已经在本轮得到证明。

27 项历史 verified 超期值也不是本轮刚刚确认：Google／Qwen／xAI／GLM 的部分权重状态；DeepSeek Pro 初始权重、参数、部署、地区；Mistral 部分模态和以服务名代替地区的旧值。保留历史值和日期供追溯，列为后续人工核对重点，不能把模型级 2026-10-09 当成其字段新鲜度。

优先顺序：

1. **Muse Spark 1.3**：取得允许官方域名下可核实型号正文；当前 1.3 全部事实保持 null/needs-review，不用旧 1.1 填充。目录名称／slug 按本轮约束不改。
2. **明确冲突**：Small 4 当前卡 6.5B 与发布文 6B／含 embedding 时 8B；Google Pro Computer Use 平台口径；Mistral Large4-0 与 Large4 的 ID 对应。需要厂商明确口径，不猜。
3. **原生服务边界**：Kimi 原生参数与百炼网关分开；Moonshot docs 跳转到 platform.kimi.com 超出既有允许清单，未采纳。若下一轮要使用该开发者域名，需单独确认允许范围。
4. **gpt-oss 托管资格**：当前模型文档有 Responses／Batch 支持标示，但所有 tier 的限制为 0；开放权重发布文与页面能力行不能证明当前账号可调用。API、Batch 等继续 needs-review，不调用账户 API 或填虚假价格。
5. **历史未知／超期**：先处理已有 27 项精确历史值的版本对应与服务地区语义，再处理未公布或没有权威正文的未知能力；不能从页面未提及推断 false。

## 验证与范围复审

- 测试先行：新增字段专项测试最初实际失败，再逐组最小回填；最终专项 **13/13** 通过。
- `npm.cmd test`：**247/247** 通过。
- `npm.cmd run lint`：**0 error**，仅原有 `ToolExplorer.jsx:48` 的一条 `<img>` warning，未处理无关 warning。
- `npm.cmd run build`：**251/251** 静态页面生成成功，Next.js 16.2.9。
- `node scripts/audit-model-sources.mjs`：执行成功；最终 110/147 HTTP 正文可读、17 跳转、37 网络待复核，保存当次 JSON。
- `node scripts/check-model-freshness.mjs`：34 模型、1,032 字段、0 模型级过期、279 字段超期、0 结构错误。
- `node scripts/generate-model-audit-report.mjs`：执行成功，使用本轮来源访问 JSON 更新生成报告。
- `git diff --check`：通过，仅既有 LF/CRLF 提示，未批量改写换行；暂存区仍为空，原有工作区候选均保留。
- 构建产物检查：34 个详情 HTML 全部存在，prerender-manifest 无缺失；模型 sitemap URL 为 35；不包含 `/ai-models/compare`。
- 静态 HTML 抽查 Grok、Qwen Plus、Llama Maverick、Kimi、Small 4、Gemini Pro：新日期／部署限定／冲突说明／知识截止／来源入口存在，未出现模板变量；总览输出 279 超期与 86 待复核。
- 独立只读复审：价格未变，模型／厂商／路由未变；所有字段来源 ID 有效，来源 URL 在允许清单内；同日来源清单不遗漏；无批量续签历史未知值。
- 浏览器限制：3001 已占用，未终止其进程；另起 3002 预览 ready 后，内置浏览器与本机只读 HTTP 都连接超时。本轮无法确认桌面／移动渲染、控制台或资源请求状态；不拿静态 HTML 检查冒充浏览器验收。临时启动的 3002 进程已结束。`next start` 提示 standalone 应用推荐独立 server 启动，是本地启动方式提示，不是构建失败。
- 本轮未修改页面结构、全局 CSS、业务功能、依赖、部署配置；保留上一轮的所有未提交候选与既有临时文件。未暂存、提交、推送或部署。

生成审计报告与本报告均是本地候选证据，不代表生产站已更新或搜索引擎已重新抓取。
