# AI 效率工具库全站复核与更新 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. 可并行进行只读官方资料研究；共享数据、路由及组件由主执行者顺序修改。

**Goal:** 在保留现有设计与用户改动的前提下，修正有证据的全站问题、更新官方模型资料，并形成可供用户确认的上线前验收包。

**Architecture:** 继续使用现有 Next.js 页面、版本化内容数据、字段级官方来源和 Node 测试。先修正审计口径，再处理生命周期与事实字段，随后检查内链、元数据、资源和实际浏览器表现；不得用改日期、删除断言或新增假路由消除告警。

**Tech Stack:** Next.js 16.2.9、React 19.2.7、现有 CSS Module/Tailwind、Node 原生测试、npm.cmd；本地预览端口 3001。

**Spec:** 本轮用户要求“检查全站，看有没有需要改动和更新的”“做一个详细的，执行步骤和方案”；用户提供的 AGENTS.md 为执行边界。模型视觉继续遵守 `docs/superpowers/specs/2026-07-21-ai-models-design.md`，本轮不重新设计页面。

## Global Constraints

- 本文件是执行方案，不代表下列开发、验收或发布步骤已完成。
- 本次“详细步骤和方案”交付只完善本计划；不继续修改业务代码、数据、配置或测试，不提交、不推送、不部署。已有执行基线保留，未完成任务不因计划写完而标记完成。
- 后续执行也不自动取得提交、推送、部署、平台提交或站外投稿权限；上线前先交付完整结果，由用户确认。
- 实际项目为 `D:\C盘迁移文件\Documents\AI效率工具库\ai-tool-guide`；C 盘同名目录是指向它的 junction，不能把外层资料工作区当作项目 Git 仓库。
- 保留已有未提交修改与未跟踪文件；禁止 `git reset --hard`、`git clean`、全项目格式化、批量换行转换。
- 不重做首页、Header、AI 工具库或模型库；确有可复现 UI 问题时只修所属页面局部样式，不修改全局 CSS。
- 不新增生产依赖，不修改 package.json/lockfile；依赖风险本阶段只分析，升级另行授权。
- 不创建 `/ai-models/compare`；继续使用页内 2–4 项对比。
- 模型事实只采用允许的官方页面正文。搜索摘要、历史 registry note、旧截图和模型记忆不能作为当次重新核实证据。
- `verifiedAt` 是实际核查日期；`publishedAt`/`updatedAt` 只能记录官方明确日期，不能把访问日期当官方更新时间。
- “仍可用”“当前推荐”“上一代”“已弃用”“已关闭”“开放权重将发布”分别记录，不互相替代。
- 未确认字段保持 needs-review/unpublished；不能用“未查到”证明“官方没有公开”，不能用权重下载证明官方不提供 API。
- 不锁死模型数量、测试数量、sitemap 数量或 Build 页面数，以本轮真实数据与生成结果为准。
- 搜索后台只操作 `aixiaolvtools.com`；不得误用已登录的 `pixelharvestwiki.com`。配额、验证码和登录由用户处理，不绕过、不重复撞限。

## Review Focus

1. 官方仍 Active 但已标 Legacy 的模型不得被假标 deprecated；已发布旧 URL 不得丢失或形成重定向环。由 Task 3 测试。
2. API ID、开放权重标识与别名不是同一概念；产品已上线但 ID 未确认也可被收录。由 Task 3/4 测试。
3. 分地区、长上下文、缓存和促销价格不得被混成一个标准价；精确阈值有冲突时保留说明。由 Task 4 测试。
4. 403/429、重定向到范围外、历史人工记录与当次成功读取正文必须分开；审计失败不自动改变事实数据。由 Task 5 测试。
5. 合法重定向、public 下载、带 query/hash 的内链与真正的动态详情 404 必须正确分类。由 Task 2/6 测试。

---

## 一、已核对的本地基线（2026-10-09）

这是本地工作区状态，不等同于当前生产版本或当前搜索引擎收录结果。

| 项目 | 本次只读结果 |
| --- | --- |
| 完整工具数据 | 100 个（tool-content.mjs） |
| 完整教程数据 | 51 个（guide-content.mjs） |
| 当前模型 | 36 个 |
| 当前厂商 | 10 个 |
| 模型家族 | 20 个 |
| API 可用模型统计 | 31 个；本次尚未按新证据回填 |
| 模型详情数据路由 | 36 个 |
| AI 模型 sitemap URL | 37 个（总览 1 + 详情 36） |
| 模型官方来源记录 | 86 个 |
| 已核实 / 官方未公开 / 待复核字段 | 513 / 517 / 6；按当前统计函数口径 |
| 超过 nextReviewAt 的模型 | 28 个 |
| Git 已修改文件 | 16 个 tracked 文件，315 行新增、119 行删除 |
| 未跟踪测试 | tests/crawl-metadata.test.mjs |
| 未跟踪临时图片 | tmp/ 下实际 8 个 PNG，保留但不纳入发布 |
| 本次 diff 空白检查 | 通过；存在 LF/CRLF 提示，不据此批量重写 |

当前 16 个已修改文件：

- `docs/research/generated-ai-models-data-audit-2026-07-22.md`
- `next.config.mjs`
- `scripts/generate-model-audit-report.mjs`
- `src/app/methodology/page.js`
- `src/app/sitemap.js`
- `src/lib/model-data.mjs`
- `src/lib/model-sources.mjs`
- `tests/ai-models-audit-scripts.test.mjs`
- `tests/ai-models-current-catalog.test.mjs`
- `tests/ai-models-data.test.mjs`
- `tests/ai-models-latest-update.test.mjs`
- `tests/ai-models-logo.test.mjs`
- `tests/ai-models-official-data.test.mjs`
- `tests/ai-models-pages.test.mjs`
- `tests/ai-models-review-refresh.test.mjs`
- `tests/content-trust.test.mjs`

已有执行基线实际记录测试169/169通过、Lint为0 error和1条ToolExplorer既有img warning；这不是后续修改后的验收结果。本计划编写/完善阶段不重跑Build，不引用旧页面数证明未来产物。最终必须重新运行全部验证。

### 已有正确实现与本地/生产差异

- 已有执行基线的生产HTTP读取显示HSTS、CSP、X-Content-Type-Options、Referrer-Policy、Permissions-Policy均存在；本轮只检查实际浏览器是否被CSP误拦，不重复增加响应头。
- favicon.ico已跳转至icon.svg；只验证最终资源与跳转，不重做图标。
- 基线生产sitemap为243个URL，本地数据导出为246个URL；这只说明存在差异，不证明生产漏页或本地已上线。最终须以实际生成目标和精确部署版本对照。
- 基线文件：`docs/research/site-maintenance-baseline-2026-10-09.md`；执行记录：`docs/research/site-maintenance-execution-2026-10-09.md`。两者是已执行证据，不替代本计划中未完成的验收。

### 已发现的优先问题

1. `scripts/audit-site.mjs` 仍使用基础 site-data 的 25 个工具、24 个教程，未覆盖实际 100 个工具、51 个教程及完整模型目录。
2. 旧审计把 `/global-ai-tools` 报缺失，但实际页面明确永久跳转 `/ai-tools`；四个模板下载也被当作缺失页面。
3. GPT-5.3-Codex 官方已于 2026-10-01 标记 deprecated，计划 2027-04-01 shutdown；本地仍在当前推荐目录。来源：[OpenAI Deprecations](https://developers.openai.com/api/docs/deprecations)。
4. Claude Sonnet 5、Haiku 4.5 仍 Active，但官方模型页归入 Legacy；不能继续作为当前推荐版本，也不能假称已退役。来源：[Sonnet 5](https://platform.claude.com/docs/en/models/sonnet-5/overview)、[Haiku 4.5](https://platform.claude.com/docs/en/models/haiku-4-5/overview)。
5. Mistral Large 4 changelog 明确“Open weights are coming soon”；本地已可下载的开放权重声明需纠正。来源：[Mistral Changelog](https://docs.mistral.ai/resources/changelogs)。
6. Llama Scout/Maverick 参数规模字段目前混入专家数量；必须按官方模型卡区分总参数、激活参数和专家数。来源：[Llama 4 MODEL_CARD](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md)。
7. Kimi K3 官方仓库已给出 `kimi-k3` API ID、开放权重及精确上下文；旧“API ID 未公开”记录需按当次正文更新，但价格等未确认字段不能连带升级。来源：[MoonshotAI/Kimi-K3](https://github.com/MoonshotAI/Kimi-K3)。
8. DeepSeek V4 Pro 的旧归档理由与当前官方目录/价格页存在冲突；必须交叉核对后修正，而不是只沿用旧发布文章。
9. Gemini 3.8 Flash 发布日期需由当前官方模型卡/时间表重新核对；本轮研究读到的是2026-09-02，本地旧记录为2026-09-22。来源：[Gemini 3.8 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash)。
10. GLM-5.3-FlashX 是与 Flash 价格不同的独立编码，不能继续当作无差别alias；Qwen Plus的北京Batch政策不能泛化为global。来源：[GLM Flash/FlashX](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash)、[Qwen Plus](https://help.aliyun.com/zh/model-studio/qwen3-7-plus)。

上述属于本地数据正确性和检查可靠性问题；本轮没有据此宣布生产发生故障或安全漏洞。

## 二、执行顺序与阶段门槛

Task 1 基线 → Task 2 审计准确性 → Task 3 目录/生命周期 → Task 4 字段/价格 → Task 5 审计可信度 → Task 6 内链/内容/SEO → Task 7 浏览器验收 → Task 8 完整验证 → Task 9 上线前交付 → Task 10 经另行授权后的发布/平台/外链。

Task 1–9 是本地执行范围。Task 10 是后续路线，不在本轮自动执行。

每个实现任务采用：先写暴露真实问题的测试 → 确认失败原因 → 最小实现 → 专项测试 → 检查任务 diff → 记录结果。纯只读检查不人为制造失败测试，也不为了本计划修改已通过的代码。

### 阶段门槛与负责边界

| 阶段 | 任务 | 输出 | 进入下一阶段条件 |
| --- | --- | --- | --- |
| A：先让检查可信 | 1–2 | 工作区基线、完整路由审计、真实问题清单 | 完整数据覆盖，资源/重定向误报和假slug漏检有测试 |
| B：模型资料正确性 | 3–5 | 当前/归档目录、逐字段证据、价格条件、真实审计报告 | 目录与详情一致，未知字段诚实表达，精确值可追溯 |
| C：全站内容与体验 | 6–7 | 内链/SEO检查、桌面与移动端浏览器记录 | 真实链接和生成页一致，无新增严重交互/资源错误 |
| D：上线前交付 | 8–9 | 全量验证、最终diff、发布候选清单 | 测试/Lint/Build通过，未验证项逐项列出，交用户确认 |
| E：另行授权 | 10 | 精确提交发布、生产验收、平台与外链记录 | 用户明确授权相应Git、部署和外部操作后才执行 |

本地代码由主执行者按任务顺序修改；官方资料可并行只读研究。研究结果必须附官方正文证据，不直接写共享数据。每个任务失败即停在该任务内定位原因，不跳到后续任务掩盖失败。

### 文件责任地图

| 文件或目录 | 责任 | 可修改条件 |
| --- | --- | --- |
| `scripts/audit-site.mjs`、`tests/site-audit.test.mjs` | 完整路由和链接分类、误报/漏检测试 | Task2 |
| `src/lib/model-data.mjs`、`src/lib/model-sources.mjs` | 生命周期、字段事实、字段级来源与日期 | Task3/4，必须有官方正文证据 |
| `next.config.mjs`、`src/app/sitemap.js` | 已发布旧URL处理、实际生成页与索引目标 | Task3/6，只改已证明的问题 |
| `scripts/audit-model-sources.mjs`、`scripts/check-model-freshness.mjs`、`scripts/generate-model-audit-report.mjs` | 可达性、字段核查周期、真实报告日期 | Task5 |
| `src/lib/seo.mjs`、`src/lib/tool-content.mjs`、`src/lib/guide-content.mjs`、`src/lib/site-data.mjs` | 元数据和真实内容关联 | Task6，禁止为消除警告编写事实或机械扩写 |
| `src/components/GuideContextLinks.jsx`、`ToolRelatedContent.jsx`、`GuideRelatedContent.jsx`、`DiscoveryDirectory.jsx` | 复用现有相关内容入口 | Task6，仅修复真实关联/链接问题，不重设计 |
| `src/components/ModelDatabase.jsx`、`ModelComparison.jsx`、`src/app/ai-models/[slug]/page.js` | 现有字段的正确展示 | Task4，仅在格式器不能准确表达新核实字段时修改 |
| `tests/ai-models-*.test.mjs`、现有SEO/内链/轮播测试 | 每项事实边界、生成页与交互回归 | 所属Task，先失败再最小修复 |
| `docs/research/` | 官方证据、基线、验收、发布候选报告 | 随对应任务更新，不伪造成功或日期 |

全局CSS、package.json、lockfile、生产依赖、部署配置不在修改清单。截图、缓存、日志和本地状态文件不进入发布候选。

## Task 1：锁定工作区与生产/本地基线

**Files:** 读取 README.md、package.json、next.config.mjs、src/app/sitemap.js、所有已有修改；新增 `docs/research/site-maintenance-baseline-2026-10-09.md`（执行时创建）。不改业务文件。

**Interfaces:** 消费现有导出 `currentAiModels`、`modelVendors`、`modelRoutes`、`getModelDataStats(models, sources)`、`sitemap()`；输出基线表、既有改动清单、实际生产与本地差异表。

- [ ] 记录 `git status --short`、`git diff --stat`、`git diff --name-status`、`git diff --check`、`git ls-files --others --exclude-standard`，不得暂存。
- [ ] 从完整工具/教程/模型模块读取数量；记录来源、待复核和过期数量，区分字段与模型统计。
- [ ] 运行现有 `npm.cmd test`、`npm.cmd run lint`，保留真实失败/警告基线，不立即修复范围外 warning。
- [ ] 只读检查生产首页、/ai-tools、/ai-models、robots.txt、sitemap.xml、icon.svg、favicon.ico 的状态、跳转、canonical、标题及响应头。
- [ ] 记录生产与本地版本无法确认的部分；不能用本地 build 推断已经上线。

**验证命令:** 上述 Git/Node/npm 命令与生产 HTTP GET；此任务不运行生成报告脚本覆盖旧报告。

**验收:** 所有已有变更有归属；临时资源和环境/密钥排除清楚；基线报告不把历史平台数据当当前事实。

**回退点:** 只有新基线文档；发现不准确时修正文档，不回滚用户代码。

## Task 2：修正全站审计的漏检与误报

**Files:** 修改 `scripts/audit-site.mjs`；新增 `tests/site-audit.test.mjs`。复用 tool-content、guide-content、model-content、site-data、public 资源及现有 redirects。

**Interfaces:** 将脚本中的审计入口隔离为 CLI；新增导出 `collectAuditRoutes(): Set<string>` 和 `classifyInternalHref(href, { routes, publicDir, redirects, generatedAssets = new Set() }): { kind, target, valid }`。routes为完整canonical路径Set，publicDir为public绝对路径，redirects为实际配置/永久跳转页解析出的源路径→目标路径Map，generatedAssets为实际应用元数据文件生成的资源URL集合；不得手写猜测的重定向/资源。kind取page / redirect / asset / anchor / missing；target为规范化后的站内目标（锚点保留hash供Task6校验），valid仅表示页面/资源存在，不证明锚点存在。import本模块不得写报告。报告使用同一完整数据集。

**首个失败测试（tests/site-audit.test.mjs，仅读源码防止旧脚本覆盖报告）:**

```js
test('audit import is protected by a CLI-only invocation guard', () => {
  const source = readFileSync(new URL('../scripts/audit-site.mjs', import.meta.url), 'utf8');
  assert.match(source, /if\s*\(\s*process\.argv\[1\]/);
});
```

从node:fs导入readFileSync。先执行该失败测试，再仅把原有顶层审计/写报告放进CLI main并加入同时比较入口路径与import.meta.url的调用guard；重跑变绿。此源码断言只是安全预检，不代替后续实际import无副作用验收。之后才安全导入模块，追加下面的覆盖失败测试，再实现纯审计接口。

```js
test('audit covers every public tool, guide and current model route', () => {
  const routes = collectAuditRoutes();
  for (const route of [...toolRoutes, ...toolCategoryRoutes,
    ...guideRoutes, ...guideCategoryRoutes, ...modelRoutes]) {
    assert.ok(routes.has(route), route);
  }
});
```

测试导入tool-content的toolRoutes/toolCategoryRoutes、guide-content的guideRoutes/guideCategoryRoutes、model-content的modelRoutes；旧脚本没有该可导入接口且覆盖不完整，不能把期望改成旧93条。当前快照完整union为246条，漏掉75工具详情、27教程详情、36模型详情、4工具分类和11教程分类；这些数字仅用于解释基线，不写死为未来验收值。

- [ ] 测试完整工具、教程、分类、模型详情均在审计范围，数量来自实际数组而不是 25/24 等常量。
- [ ] 测试`/global-ai-tools`、`/tools`由其page.js中的permanentRedirect识别为合法页面跳转；同时识别next.config中的配置redirect；两类入口都不加入canonical sitemap。
- [ ] 测试public中四个真实模板是asset；`/icon.svg`由`src/app/icon.svg`生成，也能被识别为asset，不误报为缺少public文件。
- [ ] 测试不存在的 `/ai-tools/not-a-real-tool` 和 `/ai-models/not-a-real-model` 为 missing，不能仅凭路由前缀放行。
- [ ] 测试`/ai-models/[slug]`的真实页面映射，以及`/ai-tools/category/[slug]`、`/guides/category/[slug]`优先于普通详情的映射。
- [ ] 测试query/hash正确规范化、站内fragment能单独验证；从独立Node进程实际import时stdout不出现CLI报告且已有报告mtime/内容不变。
- [ ] 测试public资源检查不能通过`..`或编码路径逃出public目录；模型/分类动态页面必须匹配已生成slug，不能仅因存在`[slug]/page.js`就放行任意路径。
- [ ] 执行 `node --test tests/site-audit.test.mjs`，确认新增断言因旧行为失败。
- [ ] 最小修改审计器；“敏感信息替换成占位符”等教学正文作为上下文复核，不仅凭关键词报成残缺 UI。
- [ ] 重跑专项测试和 `node scripts/audit-site.mjs`，记录实际 errors/warnings；脚本不得自行修站。

**验收:** 覆盖完整内容；没有下载/重定向误报，没有假 slug 漏检；不为脚本预设的 /free-tools、/submit 等猜测 URL 新增页面。

**回退点:** 只撤销本任务对脚本与新增测试的改动；保留审计产生的实际问题记录。

## Task 3：修正当前目录、生命周期与已发布旧路由

**Files:** 修改 `src/lib/model-data.mjs`、`src/lib/model-sources.mjs`；必要时调整 `next.config.mjs` 中模型重定向和 `src/app/sitemap.js` 的模型路由消费；更新 current-catalog、official-data、pages、crawl-metadata 专项测试。

**Interfaces:** 保留 `currentAiModels`、`archivedAiModels`、`modelRoutes`、`getModelBySlug(slug)` 和 `getModelDataStats`；当前数组只收当前主力/最新版产品线。归档说明分别表达 replaced / legacy / deprecated / retired，不强行扩展生命周期枚举。

**首个失败测试（tests/ai-models-current-catalog.test.mjs）:**

```js
test('deprecated GPT-5.3-Codex is excluded from the current catalog', () => {
  assert.equal(currentAiModels.some(m => m.slug === 'gpt-5-3-codex'), false);
  const archived = archivedAiModels.find(m => m.slug === 'gpt-5-3-codex');
  assert.ok(archived);
  assert.ok(archived.sourceIds.includes('openai-deprecations'));
});
```

- [ ] 测试 GPT-5.3-Codex 不再属于当前推荐列表，归档包含官方弃用依据、2026-10-01 和 2027-04-01 的准确含义。
- [ ] 测试 Sonnet 5、Haiku 4.5 因 Legacy 排除，但归档说明保留 API Active，不标已关闭。
- [ ] 测试仍为 GA 的 Mistral Large 3 不会仅因 Large 4 Preview 出现被标 deprecated；开放权重可用条目也不强制拥有托管 API ID。
- [ ] 对仅经验证组织可用的模型单独记录访问条件；例如Mythos不能仅用`apiAvailable:true`表达无门槛公开服务。保留现有生命周期枚举，采用现有字段note/访问方式说明表达门槛，不为此扩张新页面。
- [ ] 交叉核对 DeepSeek 当前目录、updates 与 pricing；若三者确认 Pro 仍为当前服务，恢复真实 Pro 记录并删除与其冲突的旧 redirect/归档理由。
- [ ] 审核旧 URL 的已发布证据，只有已发布并有确切替代关系的页面才设置永久跳转；不能把公告 `gpt-6-sol` 偷改为别名 `gpt-6.1-sol`。记录公告推荐 ID 与本站目标 slug 的区别。
- [ ] 测试无重复 slug、无自跳转/重定向环、无当前详情同时被永久跳转、所有 replacementModelSlug 有效。
- [ ] 专项测试失败确认后实施最小目录修改；同步动态数量、ItemList、generateStaticParams 与 sitemap，数量不预设。

**验证命令:** `node --test tests/ai-models-current-catalog.test.mjs tests/ai-models-official-data.test.mjs tests/ai-models-pages.test.mjs tests/crawl-metadata.test.mjs`。

**验收:** 最新、可用和推荐不混淆；已发布链接有明确处理；没有 `/ai-models/compare`；目录/详情/sitemap 动态一致。

**回退点:** 为本任务保存前后目录对照及精确 diff；需要退回时仅用补丁逆转本任务，保留此前修改。

## Task 4：逐字段回填官方复核、参数与价格

**Files:** 修改 model-data、model-sources；更新 `docs/research/ai-models-official-audit-2026-07-22.md`；更新 latest-update、review-refresh、data、official-data 测试。UI 仅在确实无法展示现有字段时调整 ModelDatabase/ModelComparison/详情模板的数据格式器，不改变版式。

**Interfaces:** 保留事实字段 `{ value, unit, status, sourceId, verifiedAt, verificationMethod, note }` 和现有 pricing 结构。所有字段引用 modelSourceById；只对实际读到的字段更新核查日期。

**首个失败测试（tests/ai-models-review-refresh.test.mjs）:**

```js
test('Kimi K3 exposes only the API and context facts confirmed by its official repository', () => {
  const model = currentAiModels.find(m => m.slug === 'kimi-k3');
  assert.equal(typeof model.officialModelId === 'string'
    ? model.officialModelId : model.officialModelId.value, 'kimi-k3');
  assert.equal(model.apiAvailable.value, true);
  assert.equal(model.contextWindow.value, 1048576);
  assert.equal(model.openWeights.value, true);
  assert.ok(model.contextWindow.sourceId);
  assert.ok(model.contextWindow.verificationMethod);
});
```

- [ ] 将 28 条过期记录按 OpenAI/Anthropic、Google/DeepSeek/Qwen/Zhipu、Meta/xAI/Mistral/Moonshot 分组研究；共享文件由主执行者串行回填。
- [ ] 同时复核最近更新的8条记录，不能因`nextReviewAt`未过期就跳过事实审查；重点检查GPT-6.1 Sol推理等级和发布来源、Fable/Mythos的专属文档与访问门槛、Large4实际权重可获得性、Muse1.3是否有闭源依据。
- [ ] 写参数规模单元测试：Llama 总参数不能等于专家数，单位一致，激活参数与总参数分别有来源。
- [ ] 写标识类型测试：Llama下载Core ID/仓库ID不得作为官方托管API ID；版本名称也不能未经证据当成可调用snapshot ID。
- [ ] 写 Kimi K3 测试：官方仓库确认的 ID `kimi-k3`、API 可用、1,048,576 tokens、2.8T/104B、开放权重和 reasoning effort 可展示；未确认价格/最大输出/知识截止仍非 verified。
- [ ] 写 Large 4 测试：API Preview 可用不等于权重已经发布；不把两周促销价写成永久 Standard 价格。
- [ ] 写价格测试：Standard/缓存/Batch/长上下文/地区/时段不互相覆盖；USD、CNY 不换算；未知值为 null+状态，不能显示成 0。
- [ ] 写已公开/未知边界测试：查到的公开字段不得继续显示“官方未公开”；仅未找到正文时用needs-review；官方真实零价可以保留但必须有来源，不能以零值代替未知值。
- [ ] 写推理等级和日期来源测试：不支持的`none`/`minimal`不能继承通用默认；accessedAt/verifiedAt不能赋给官方updatedAt；模型发布日与当前网页更新时间分别引用证据。
- [ ] 写型号/日期测试：Gemini 3.8 Flash的发布日引用真实发布依据；GLM FlashX与Flash不合并；Qwen fixed snapshot不继承mutable ID才支持的北京Batch功能。
- [ ] 写来源测试：Muse Spark 1.3 名称和发布日可用当前官方首页证据，不能把历史 1.1 的 API、上下文、模态外推到 1.3。
- [ ] 实际打开每条官方来源正文，记录 pageTitle、url、finalUrl、访问日期、官方显示日期和核实字段；有官方冲突时写 note，不宣称全部交叉一致。
- [ ] 回填事实；没有核实的能力不跟随模型 lastVerifiedAt 自动更新。无法打开的普通字段保持 needs-review，不伪装“已核实”。
- [ ] 修正`model-sources.mjs`末尾`refreshedOfficialSourceReviews`旧日期覆盖行为：逐条确认的当日复核记录不能被循环重置为2026-09-23；旧来源也不能因此全部刷新成当日。
- [ ] Google入门价注明有效截止日期，不替代后续常规价；DeepSeek高峰/非高峰分开；Qwen东京出现两页价差时该地域继续needs-review。现有结构不足表达时只增加必要价格条件字段并补测试，无法可靠展示的档位不强塞Standard。
- [ ] DeepSeek精确上下文/最大输出优先引用当次可读的官方Lists Models和API参考；明确是官方文档示例，不声称执行过实际账户API请求。默认输出上限不代替最大输出。
- [ ] Large4单独核实标准原价、限时优惠和Batch适用性；只有一般“50%折扣”且未确认型号独立档位时，不自动把缓存/促销价格除二生成精确Batch价。
- [ ] 专项测试通过后，运行字段结构检查；报告每家更新内容、保留未知内容和当前数量。

**验证命令:** `node --test tests/ai-models-data.test.mjs tests/ai-models-official-data.test.mjs tests/ai-models-latest-update.test.mjs tests/ai-models-review-refresh.test.mjs`；`node scripts/check-model-freshness.mjs`。

**验收:** 精确字段均有可追溯来源/日期/方法；没有虚构价格、成绩、输出上限；28 条均有复核结论，但“处理完复核”不强制等于“全部核实”。

**回退点:** 按厂商保留修改清单与证据；有疑问时只退回对应字段和来源声明，不回退其他已确认数据。

## Task 5：使来源审计、刷新周期和报告如实反映风险

**Files:** 修改 `scripts/audit-model-sources.mjs`、`scripts/check-model-freshness.mjs`、`scripts/generate-model-audit-report.mjs`；必要时调整 model-data 中统计函数；更新 `tests/ai-models-audit-scripts.test.mjs`、`tests/ai-models-review-refresh.test.mjs`。

**Interfaces:** 保留 `auditSources(sources, { fetchImpl, timeoutMs })`、`checkModelFreshness(models, { asOf })`；`buildAuditReport({ asOf = 当前UTC日期 } = {})` 使用明确审计日期。来源结果新增/明确区分可达、正文可读、受限、历史人工已核查和当次待人工复核；不自动覆盖人工事实。

**首个失败测试（tests/ai-models-audit-scripts.test.mjs）:**

```js
test('historical verification does not hide a current 404 source', async () => {
  const [result] = await auditSources([{
    id: 'official-fixture', url: 'https://openai.com/not-found',
    verificationStatus: 'verified', verificationMethod: 'manual',
    verifiedAt: '2026-08-05'
  }], { fetchImpl: async () => ({ ok: false, status: 404, redirected: false,
    url: 'https://openai.com/not-found' }) });
  assert.equal(result.reachable, false);
  assert.equal(result.manualVerified, true);
  assert.equal(result.needsManualReview, true);
});
```

这是网络状态测试fixture，不作为模型来源或生产数据登记。

- [ ] 测试 HTTP 200、301/302、403、429、404、超时分别记录，403/429 不能被称为当次成功读取正文。
- [ ] 测试最终跳转 URL 也受官方域名规则限制；不静默扩大 allowlist。
- [ ] 测试历史 manual verified 不能掩盖当次404/受限；同时保留历史核查记录，不自动将既有事实判错。
- [ ] 测试 `asOf` 晚于最新模型核查日时，报告仍能发现过期；不能用 stats.updatedAt 固定“今天”。
- [ ] 测试价格/目录/弃用7天，上下文/输出14天，知识截止/基准30天的字段级窗口；区分过期模型数与过期字段数。
- [ ] 最小实现；复用原生 fetch 和已有 Schema，不增加定时抓取服务或生产实时网络请求。
- [ ] 按顺序运行三个审计脚本，再生成报告；文档文件名仍为2026-07-22时正文写真实复核日期。

**验证命令:** `node --test tests/ai-models-audit-scripts.test.mjs tests/ai-models-review-refresh.test.mjs`；`node scripts/audit-model-sources.mjs`；`node scripts/check-model-freshness.mjs`；`node scripts/generate-model-audit-report.mjs`。

**验收:** 报告没有“历史86条已核实=今天86条全部重新读过”的错觉；无法确认的字段公开列出；审计不会抓取时自动改模型数据。

**回退点:** 保留旧生成报告供对照；只逆转本任务脚本/统计修改，重新用相应版本生成报告，不手写假结果。

## Task 6：复核内链、下载、内容元数据和基本安全

**Files:** 首先只读 `src/lib/seo.mjs`、tool-content、guide-content、site-data、GuideContextLinks、ToolRelatedContent、GuideRelatedContent、DiscoveryDirectory、Header/Footer、robots/sitemap/next.config。真实问题的修复只落入所属文件；测试使用 internal-linking、tool-content、guide-relationships、seo-optimizations、crawl-tool-hub、content-trust、home-marquee-semantics，必要时新增 `tests/site-audit.test.mjs` 断言。

**Interfaces:** 复用`src/lib/seo.mjs`的`pageMetadata`、`buildCanonicalUrl`和既有描述函数；`getToolRelations(slug)`由`src/lib/tool-content.mjs`导出，返回guides/videos/comparisons；`getGuideContext(guide)`由`src/lib/guide-content.mjs`导出，返回category/relatedGuides/relatedTools/relatedVideos/relatedComparisons。不另建导航系统或全站关键词链接组件。

- [ ] 对本地最终生成页面抓取内链，区分 canonical 页面、重定向、下载与资源；检查真实404、孤立详情、循环跳转和失效锚点。
- [ ] 为真实生成页逐项检查HTTP、目标id锚点、标题、canonical、JSON-LD和sitemap成员关系；源码正则检查只作为补充，不能替代生成产物检查。不要用从同一routeSet临时生成的XML反证该routeSet正确。
- [ ] 检查工具→相关教程/对比、教程→工具/分类、模型→工具/来源的真实关联；只补有依据的缺失关系，不让每页出现相同链接墙。
- [ ] 关系回归覆盖实际已使用的组件：工具页的默认导出ToolRelatedContent、教程详情的命名导出GuideRelatedContent；不要把未被该页使用的GuideContextLinks单独通过当成教程页验收。
- [ ] 复核全部 canonical 页标题/description；70字符仅是本站筛查阈值，不声称搜索引擎要求。已经完成且真实完整的描述不再机械扩写。
- [ ] 验证 About/Privacy 描述不重复、对比与视频标题区分、首页 title 简明；元数据必须与正文一致，不补未经核实的“免费”“最新”“最强”等说法。
- [ ] 检查 sitemap 只包含真实索引目标，不塞 redirect、缺失详情或 compare 假路由；lastModified 只有真实内容修改日期。
- [ ] 检查首页 SSR 轮播仍为10张真实卡/10个唯一链接，客户端为60张视觉卡；不改动画方向、速度、间距。
- [ ] 只读核对安全响应头、CSP实际阻拦和 `npm.cmd audit --json`；发现依赖风险给出影响/修复版本，不运行 audit fix/update、不改依赖。
- [ ] 对实际缺陷先补失败测试，再局部修复；仅属平台历史快照的问题列入上线后观察，不改正确生产内容。

**验证命令:** `node --test tests/internal-linking.test.mjs tests/tool-content.test.mjs tests/guide-relationships.test.mjs tests/seo-optimizations.test.mjs tests/crawl-tool-hub.test.mjs tests/content-trust.test.mjs tests/home-marquee-semantics.test.mjs tests/site-audit.test.mjs`；生产与本地HTTP检查；`npm.cmd audit --json`（有漏洞时非零退出不等于命令未运行）。

**验收:** 站内真实链接/下载无新增404；规范URL与正文一致；不调整确认过的页面设计；不存在为消除审计警告虚造的路由或事实。

**回退点:** 每个缺陷单独记录最小diff；可撤销对应关系/文案/头部修复，不影响此前模型数据更新。

## Task 7：生产模式浏览器与性能验收

**Files:** 不预设UI改动；新增 `docs/research/site-maintenance-browser-acceptance-2026-10-09.md`。截图与日志放 tmp/ 或明确不发布的 outputs/；若发现缺陷，回到所属 Task 写测试再修。

**Interfaces:** 最终本地 build → `npm.cmd start` → `http://localhost:3001`；不得测试旧dev缓存后宣称最终产物验收。

- [ ] 桌面1440px、手机390px覆盖首页、/ai-tools、/ai-models、工具/教程/对比/视频/模板/关于/联系/隐私/方法论代表页。
- [ ] 首页轮播额外检查1280/1024/768px：hydration前不空白、不撑高，三条轨道右/左/右、28/32/36秒、18px间距、Hover暂停和恢复均不变。
- [ ] 所有当前模型详情执行HTTP/标题/canonical/来源一致性检查；每家至少一张浏览器视觉检查，重点检查改生命周期、Kimi、Llama、Large4和价格分层页。
- [ ] 模型搜索、厂商/家族/生命周期/API/模态筛选、空结果、卡片/表格切换、2–4模型对比、清空、FAQ、移动筛选抽屉均实测。
- [ ] 验证输入焦点可见、外层搜索边框、Logo请求200、无图片裁切、无页面级横向滚动；手机按钮和对比栏不遮挡。
- [ ] 记录控制台error、hydration mismatch、资源404与新warning；未登录平台或浏览器桥接失败要写未验证，不能用历史截图补结论。
- [ ] 记录模型页原始/gzip体积、DOM节点、布局偏移及主要交互表现；先与基线比较，只有可复现退化才优化，不为缩小HTML删可索引内容。

**验收:** 代表页1440/390通过；所有详情HTTP与SEO通过；无新增资源错误、hydration错误和横向溢出。布局稳定用实际观察或指标证明，不能无依据声称CLS=0。

**回退点:** 纯验收不改代码；发现问题转回所属Task，修复后重跑受影响页及回归页。

## Task 8：完整验证、独立审查与最终差异审计

**Files:** 新增 `docs/research/site-maintenance-release-check-2026-10-09.md`；更新事实审计报告。代码仅在独立审查确认缺陷后回到所属任务修改。

**Interfaces:** 消费Tasks1–7真实结果；输出最终测试数、Build数、模型/厂商/详情/sitemap数量、错误清单与完整文件范围。

- [ ] 独立审查官方字段、生命周期、重定向、审计口径和用户已有改动的保留情况；不得用只看测试通过替代事实审查。
- [ ] 按顺序运行三个模型审计脚本，保存实际网络/字段结果。
- [ ] 依次运行 `npm.cmd test`、`npm.cmd run lint`、`npm.cmd run build`、`git diff --check`。
- [ ] Lint目标为0 error；不顺手处理ToolExplorer既有img warning。其他warning逐条说明来源。
- [ ] 从真实build产物复核静态页数，确认全部当前模型详情生成且无/ai-models/compare；复核sitemap数量等于动态路由数据。
- [ ] 最终diff排除tmp、缓存、日志、密钥、测试输出和无关格式化；保留用户文件，不使用git add .或git add -A。
- [ ] 最终代码变化后重新检查受影响浏览器页面；没有证据的项保持未验证。

**验收:** 所有代码测试/build通过；任何事实或严重运行缺陷都阻断交付为“可上线”；网络无法读取且页面如实标未知的项列透明风险，不伪造0告警。

**回退点:** 不提交、不推送；独立审查问题使用最小补丁修复。已有改动不被清空。

## Task 9：交付上线前确认包（在此停止）

**Files:** 发布检查报告与上述研究/计划文档；不修改生产环境。

- [ ] 输出新增/保留/恢复/归档模型对照表，解释所有数量变化。
- [ ] 输出改动文件、专项/全量测试、Lint、Build、桌面/手机验收、资源/控制台结果。
- [ ] 输出未核实字段与官方冲突、访问受限、依赖风险、平台配额等未完成项。
- [ ] 输出本地已有未提交修改与本轮新增修改范围，明确临时文件不纳入发布。
- [ ] 交付本地预览地址和必要截图，说明未提交/未推送/未部署；等待用户确认是否发布。

**验收:** 用户可以依据证据判断是否上线，而非仅得到“全部完成”。

**回退点:** 此时只存在本地变更；没有任何需要生产回滚的操作。

## Task 10：用户另行授权后的发布、搜索平台与外链阶段

本阶段不属于本轮执行授权。不得在完成Task9后自动继续。

- [ ] 获得明确提交/推送/部署授权后，审计并按模型数据/审计、站点正确性两类分批暂存；提交前检查暂存diff，排除tmp与本地状态文件。
- [ ] 按现有已验证发布流程部署精确commit，不自行更换服务器、容器、端口、域名或部署配置。部署前记录当前生产版本及原流程回滚办法。
- [ ] 生产只读验收通过后生成小范围变更URL清单；仅对实际改变的页面执行用户授权的Google/Bing/百度提交，区分提交成功与收录。
- [ ] /ai-tools若仍显示旧搜索快照，先URL检查当前抓取状态，不改已经正确的标题/canonical来迁就旧缓存。
- [ ] 百度先检查已提交备案反馈的状态和当前quota；额度为0或反馈仍处理中则记录并停止，不重复提交同一反馈。
- [ ] 外链先读取当前Bing报告，核查自有GitHub README官网链接；站外仓库设置、投稿、反馈和邮件须有对应授权。
- [ ] 只准备相关、人工编辑、可核实的引用资源和投稿草稿；不购买链接、不批量目录投放、不互换友情链接。
- [ ] 以变更后3/7/14天快照观察抓取、索引、异常和流量；提醒/监控只有用户要求时才创建，不能承诺排名或收录增长。

**验收:** 精确commit与生产一致；真正的 changed URL才提交；提交/接收/抓取/索引四种状态分别报告。

## 三、完成定义与风险

完成定义：Tasks1–8取得真实验证证据，Task9交付且未执行Task10。计划不承诺固定模型数、搜索排名提升、全部官方页面可访问或全部未知字段消失。

主要风险与处理：

- 官方目录/公告冲突：优先当前目录和生命周期表，保留冲突原文及日期；不按单页“latest”推断全厂商路线。
- 数据更新会影响旧路由：先证明已发布URL，测试替代链与真实详情；不盲目删除或全部跳首页。
- 当前工作区已有多项改动：记录baseline、按Task保存diff，只逆转本任务补丁。
- D盘junction与权限限制：直接使用真实项目路径；必要诊断使用限定权限，不改全局Git配置、不迁移项目。
- 网络与后台权限受限：区分无法访问与数据错误，不绕过登录/验证码，不制造核查日期。
- 本轮涉及参数/价格，自动测试只能检查结构与输出：必须由官方正文证据和独立审查共同确认事实。

## 四、最终交付清单

1. 基线与实际问题清单（已修/无须改/待确认分别记录）。
2. 完整模型前后目录与字段级官方证据。
3. 真实来源可达性、新鲜度与数据审计报告。
4. 全站内链/下载/canonical/sitemap/metadata检查结果。
5. 桌面和手机截图、功能与运行错误记录。
6. 测试/Lint/Build/diff原始结果摘要及实际数量。
7. 最终文件范围、临时文件排除清单、上线条件与剩余风险。
8. 待用户确认的发布和平台提交步骤；未授权时不执行。
