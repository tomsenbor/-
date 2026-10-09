# 全站维护上线前发布候选交付

> 历史快照说明（2026-10-09）：本文正文保留二次字段核查之前的数据，不能作为当前最终统计或部署批准。最新字段结果见 [二次字段核查](./model-field-follow-up-2026-10-09.md)。本次重新验证：247/247 测试、Lint 0 error/1 既有 warning、Build 251；生产仍为 33 个模型，本地为 34。发布前仍需处理超期字段提示、未知分层价格误标已核实、Muse 待核实能力参与推荐、地区语义和依赖风险；本轮未提交、推送或部署。

日期：2026-10-09。授权范围为本地Tasks1–9；Task10的提交、推送、部署、搜索平台提交和站外投稿均未执行。

## 结果与动态统计

按计划完成审计准确性、生命周期、字段来源/价格展示、真实内链/元数据修复、浏览器验收和完整验证。完整工具100、教程51。

| 项目 | 最终本地结果 |
| --- | --- |
| 当前模型 / 厂商 / 家族 | 34 / 10 / 20 |
| 模型详情 / AI模型sitemap URL | 34 / 35（1总览+34详情） |
| 已确认API / 开放权重 / preview | 29 / 12 / 4 |
| 归档记录 | 25，不生成当前详情页 |
| 官方来源 | 109；历史人工记录107，本次日期记录61，2条Muse待人工复核 |
| 字段状态统计 | 已核实560 / 官方未公开356 / 待复核91 |
| 标准输入输出价格完整 | 28个模型；不要求未公布价格的模型填满 |
| 新鲜度 | 1032个顶层事实检查，模型级超期0、字段级超期414、结构错误0 |
| 最近一次来源网络检查 | 正文可读69/109、跳转14、访问待复核40 |
| 正式页面 / Build静态产物 | 244 / 251 |

字段状态统计与新鲜度扫描范围不同，不能直接求和比较；价格子字段/可选空字段的扫描口径见实际脚本。`verifiedModelCount=34`表示模型级本轮已审查记录，不表示每个字段均为verified或仍在核查周期内。

当前目录（按厂商分组）：

- OpenAI：GPT-6 Astra、GPT-6.1 Sol、GPT-6 Luna、gpt-oss-120b、gpt-oss-20b。
- Anthropic：Claude Opus 5.5、Fable 5.1、Mythos 5.1、Sonnet 5.5、Haiku 5.5。
- Google：Gemini 3.8 Flash、3.1 Pro Preview、3.5 Flash-Lite。
- DeepSeek：V4.1 Flash、V4 Pro。
- Alibaba/Qwen：Qwen3.8 Max、Qwen3.8 Flash、Qwen3.7 Plus。
- Meta：Muse Spark 1.3、Llama 4 Scout、Llama 4 Maverick。
- xAI：Grok 4.7、Grok Build 0.1。
- Mistral：Large 4、Medium 3.5、Small 4、Large 3、Ministral 3 14B/8B/3B、Codestral 25.08。
- Moonshot：Kimi K3。
- Zhipu：GLM-5.3、GLM-5.3-Flash。

本轮不是通过增减数量达到预设目标。前后目录和旧URL证据详见`site-maintenance-catalog-2026-10-09.md`。

## 已完成修正

1. 全站审计从基础种子数据切换到完整工具/教程/模型与实际路由，区分重定向、下载资源、锚点和真实不存在slug；import不写报告。
2. GPT-5.3-Codex按官方弃用与计划关闭日期归档；Legacy Claude仍Active但退出当前推荐，不能称已关闭。DeepSeek Pro按当前GA证据恢复。Mistral Large 4明确preview/开放权重coming soon。
3. Llama总/激活参数与专家数分开，下载ID不当API ID；Kimi按官方仓库补ID/上下文/权重，但未确认的价格、最大输出、知识截止不连带升级。
4. 地区、币种、缓存写入、Batch File/Chat、长上下文、促销分别保存/展示；GLM官方缩写有来源，未擅自转精确整数；Mythos访问门槛明确。
5. 字段核查日期与来源历史、当次HTTP访问分别记录；不通过修改全部日期消除414个超期字段。Muse不能从旧版能力外推，相关事实保持待复核。
6. 修复9个教程分类学习入口、4个短描述页面和1个视频别名重复URL。只修改metadata/链接/路由，不重写正文。
7. 实际浏览器发现并修复三处局部响应式级联问题：教程手机单列、对比页手机正文/目录、模型表格局部滚动。全局CSS未改。

## 最终验证

- `npm.cmd test`：234/234通过，失败/跳过0。
- `npm.cmd run lint`：0 error，仅1条原有ToolExplorer.jsx:48 `<img>` warning。
- `npm.cmd run build`：成功，251/251静态产物；34模型详情。不生成`/ai-models/compare`。
- `git diff --check`：通过；只有换行提示，不批量改写LF/CRLF。
- `node scripts/audit-model-sources.mjs docs/research/site-maintenance-source-access-2026-10-09.json`：实际运行，69/109正文可读、14跳转、40访问待复核，不自动改变事实。
- `node scripts/check-model-freshness.mjs`：成功，414项字段周期提醒、结构错误0，不掩盖WARN。
- `node scripts/generate-model-audit-report.mjs docs/research/generated-ai-models-data-audit-2026-07-22.md docs/research/site-maintenance-source-access-2026-10-09.json`：实际运行并带入本次访问JSON，报告正文真实日期2026-10-09，文件名保留原2026-07-22。
- `node scripts/audit-site.mjs docs/research/site-maintenance-site-audit-2026-10-09.md`：0 error / warning / needs-confirmation。
- 最终HTTP全量：244页、379段JSON-LD、257个资源、8569处内链/2209处锚点、18条redirect通过；11个无效URL按预期404。
- 桌面/手机实际交互和截图：见`site-maintenance-browser-acceptance-2026-10-09.md`，浏览器console无新增error/warn、资源无404。
- 首页SSR真实卡10、唯一链接10、每个名称一次；客户端60视觉卡，副本链接0。
- 独立只读代码复审没有剩余Critical/Important；新增响应式样式另独立运行专项测试，实际浏览器computed-style复核通过。

测试中的既有Node MODULE_TYPELESS_PACKAGE_JSON提示未顺手通过改package.json处理。Build产物251与sitemap正式页244不是同一口径，额外项含跳转、元数据和系统生成目标，集合检查没有缺页。

## Git候选范围

HEAD仍为`d068aba577248915b616e42afe7a36b054ce2ffc`，暂存区为空。本轮没有新增提交、推送或部署。

保留原16个tracked修改；最终32个tracked修改、14个新增候选，共46个候选文件。tracked差异为2101行新增、346行删除；这包括此前保留的改动，不是全部由本轮产生，也不含未跟踪候选文件行数。

### 修改的32个tracked文件

```text
docs/research/ai-models-official-audit-2026-07-22.md
docs/research/generated-ai-models-data-audit-2026-07-22.md
next.config.mjs
scripts/audit-model-sources.mjs
scripts/audit-site.mjs
scripts/check-model-freshness.mjs
scripts/generate-model-audit-report.mjs
src/app/ai-models/[slug]/page.js
src/app/ai-models/ai-models.module.css
src/app/compare/[slug]/page.module.css
src/app/contact/page.js
src/app/free-ai-tools/page.js
src/app/methodology/page.js
src/app/sitemap.js
src/app/templates/page.js
src/app/videos/[slug]/page.js
src/components/GuideListShowcase.jsx
src/components/ModelDatabase.jsx
src/lib/model-data.mjs
src/lib/model-explorer.mjs
src/lib/model-sources.mjs
tests/ai-models-audit-scripts.test.mjs
tests/ai-models-current-catalog.test.mjs
tests/ai-models-data.test.mjs
tests/ai-models-latest-update.test.mjs
tests/ai-models-logo.test.mjs
tests/ai-models-official-data.test.mjs
tests/ai-models-pages.test.mjs
tests/ai-models-review-refresh.test.mjs
tests/content-trust.test.mjs
tests/internal-linking.test.mjs
tests/seo-optimizations.test.mjs
```

### 新增的14个候选文件

```text
docs/research/site-maintenance-baseline-2026-10-09.md
docs/research/site-maintenance-catalog-2026-10-09.md
docs/research/site-maintenance-execution-2026-10-09.md
docs/research/site-maintenance-security-2026-10-09.md
docs/research/site-maintenance-site-audit-2026-10-09.md
docs/research/site-maintenance-source-access-2026-10-09.json
docs/research/site-maintenance-browser-acceptance-2026-10-09.md
docs/research/site-maintenance-release-check-2026-10-09.md
docs/superpowers/plans/2026-10-09-site-maintenance.md
src/components/GuideListShowcase.module.css
tests/ai-models-pricing.test.mjs
tests/crawl-metadata.test.mjs
tests/responsive-reading.test.mjs
tests/site-audit.test.mjs
```

### 排除且原样保留的8个验收PNG

```text
tmp/ai-models-desktop-1440-final.png
tmp/ai-models-logo-1440.png
tmp/ai-models-logo-390.png
tmp/ai-models-mobile-390-final.png
tmp/ai-models-release-1440.png
tmp/ai-models-release-390.png
tmp/ai-tools-brand-reference.png
tmp/ai-tools-hero-reference.png
```

本轮新截图保存在工作区外允许的visualizations目录，未加入Git。`.next`/node_modules等构建缓存未进入候选。没有删除文件，未触碰.env或密钥，没有`git add .`/`git add -A`。

package.json、package-lock.json、全局CSS、Dockerfile、docker-compose.yml、Caddyfile.example无差异；Next配置仅精确旧URL跳转变更。首页轮播组件没有本轮业务修改，只验证既有SSR/客户端分离与速度/方向。

## 风险与上线前选择

1. **事实复核并非全部完成**：91个字段待复核、414个字段超过建议周期；旧的“官方未公开”状态也会超期。Muse Spark1.3本次正文受限，不能宣布全部参数正式verified。保持透明标签，需后续人工补证；详细字段清单在生成审计报告。
2. **40个来源当次访问受限/失败**：含403、超时/fetch failed、一个Moonshot旧页面404。历史人工确认仍保留，当前访问成功与事实确认不混淆；不因网络失败自动删除模型。Kimi最新仓库可访问。
3. **依赖P1另案**：官方npm registry只读审计发现19个受影响包（1critical/14high/4moderate，非19个独立漏洞）。Next16.2.9+sharp进入standalone，应单独授权同major安全升级与回归；未证明当前站存在对应实际攻击路径。当前Docker Linux等配置与部分Windows利用前提不同，不能称完全安全。默认镜像audit405也不等于零漏洞。见独立安全报告。
4. **真实性能未全量测量**：实际模型库gzip47,920 bytes、DOM约2364节点；没有真实用户LCP/INP/CLS数值。未做逐帧CLS或全套实际设备/屏幕阅读器认证；不填零值。
5. **生产未改变**：本轮只读生产基线/本地验收，未重新确认服务器commit；本地244正式URL不能当已部署数量。Google/Bing/百度提交、外链合作和备案反馈也未在本轮操作。

结论：本地测试、Lint、Build、内链/路由/资源及代表页面视觉门槛通过，已形成可审核的发布候选；并非“所有资料均最新且无风险”。用户确认上述范围与风险并明确授权相应Git/部署步骤后，才进入Task10。

## 后续顺序（未执行）

1. 用户审核本文件，决定先补人工事实证据/处理依赖P1，或接受当前透明未知状态的候选；不静默扩大范围。
2. 若授权提交：只暂存上述候选，复查cached diff，排除tmp与构建产物；不得丢弃其他用户修改。
3. 若授权推送/部署：使用精确提交与当前服务器发布/回滚流程，核对生产canonical/sitemap/安全头/资源/核心交互。发布前记录当前版本及回滚目标，不用旧部署结果替代。
4. 生产验收成功并授权后，仅通知实际改变的URL；搜索平台接受提交不等于已索引，配额/验证码停止交用户处理。
5. 外链优化先交付真实原创资料与可引用来源，再按单独授权投稿/联系，不买链接、不批量目录刷链。
