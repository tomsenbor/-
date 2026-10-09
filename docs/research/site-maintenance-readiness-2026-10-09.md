# 二次字段核查后的上线前检查

> 后续状态：本报告是修复前历史快照。2026-10-09后续已完成四项呈现修复与定向依赖升级，最终本地测试267/267、Lint 0 error/1既有warning、Build251通过；最新数据为94个待复核和287个超期字段。详见 [上线前问题修复与本地验收](site-maintenance-publication-fixes-2026-10-09.md)。未提交、推送或部署；下文保留原检查证据，不作为当前候选状态。

核查日期：2026-10-09。范围：最终本地构建、工作区差异和当前生产站只读检查。没有暂存、提交、推送、部署、依赖升级或生产配置变更。本报告不等于部署批准或全部字段已确认。

## 结论

测试、Lint、Build、路由和基础浏览器检查通过，但暂不建议直接发布当前工作区。应先处理字段状态和价格分层呈现问题，确认未核实能力标签，评估依赖告警，并锁定精确发布提交与回滚对象。

## 当前本地统计

| 项目 | 结果 |
| --- | --- |
| 当前模型 / 厂商 / 家族 | 34 / 10 / 20 |
| 详情页 / 模型 sitemap URL | 34 / 35（总览1 + 详情34） |
| 已确认 API / 开放权重 / preview | 29 / 13 / 4 |
| 归档模型 | 25，不生成当前详情 |
| 官方来源 | 147 |
| 已核实 / 官方未公开 / 待复核字段 | 645 / 276 / 86 |
| 新鲜度扫描 | 1032 个顶层事实；超期字段279、超期模型0、结构错误0 |
| 标准输入输出价格完整 | 28 个模型 |
| 正式 canonical 页面 / Build 静态产物 | 244 / 251 |

字段状态统计和新鲜度扫描口径不同，不直接求和。279 个超期字段包含27个保留旧证据的 verified 字段，其余主要是未公开/未确认字段；不能靠统一刷新日期消除。模型级最近核查日期不代表所有字段在周期内。

## 本次重新执行的验证

- npm.cmd test：247/247，失败/跳过0，退出码0。
- npm.cmd run lint：退出码0；0 error，1条既有 ToolExplorer.jsx 第48行 img warning。
- npm.cmd run build：最终退出码0，251个静态产物。首次因沙箱无法写 .next/trace 失败；同一命令限定权限重试通过，未删除缓存或改配置。
- git diff --check：退出码0；只有既有LF/CRLF提示，未批量改写。
- runSiteAudit()：0问题；244路由、100工具、51教程、34模型。
- checkModelFreshness()：34模型、1032顶层事实，279超期字段、0结构错误。
- 最终构建 sitemap 全量GET：244/244 HTTP 200；各页H1为1、canonical匹配路径；379段JSON-LD均可解析。
- HTML引用的 /_next/、/icons/、/brand-icons/：150个唯一资源GET均200；不是全public目录普查。
- /ai-models/compare：HTTP 404，未生成独立对比路由。
- 首页SSR语义区域：10真实卡、10唯一详情链接，工具名最大重复次数1；装饰副本0。统计排除script/RSC序列化内容。

## 浏览器验收边界

既有 localhost:3001 进程仍显示核查前414/91，不能作为最终数据对象。本次另启 localhost:3002 验收最终构建，显示279/86；未停止或替换原进程。存在既有 standalone 启动提示，不代表部署方式认证。

- 最终构建 /ai-models，1440px：34行表格，横向滚动在容器内；卡片、Moonshot筛选、搜索无结果、双模型参数对比、FAQ展开可用。
- 最终构建 /ai-models，390px：实测页面宽390，无页面级横向滚动；标题两段为“找到适合你的 / AI 模型”；抽屉筛选出唯一Kimi K3并正常关闭。
- 最终构建 DeepSeek Pro详情，1440px：scrollWidth1425不超过视口；Logo无破损、控制台error/warn 0；字段呈现问题见下。
- 当前生产 /ai-models，1440/390px：均无页面级横向滚动，Logo无破损，控制台error/warn 0；采集25条网络事件无4xx/5xx或加载失败，未截断。
- 本次未逐页人工视觉检查244页，也未重跑首页五断点长时间循环和CLS性能测量。此前浏览器报告不等于本次重跑。
- 高层viewport接口未即时作用于既有标签，使用允许的页面尺寸模拟并读取innerWidth验证；一次顶部截图捕获超时，未据此声称截图通过。

## 当前生产差异

https://aixiaolvtools.com 的首页、模型库、sitemap.xml、robots.txt 均200；HSTS、CSP、X-Content-Type-Options、Referrer-Policy、Permissions-Policy均存在。CSP仍允许inline，不是严格CSP。

生产sitemap243个URL，模型详情33、模型URL34；本地244个URL，模型详情34、模型URL35。候选尚未部署。

本地新增路径 claude-sonnet-5-5、claude-haiku-5-5、mistral-large-4 在生产404；deepseek-v4-pro生产308到deepseek-v4-1-flash。生产仍有本地已替换的gpt-5-3-codex、claude-sonnet-5、claude-haiku-4-5。

34个本地模型路径的生产GET：30同路径200、3新路径404、1跳转至Flash；部分同路径标题/版本仍旧。这是未部署的版本差异，不是本轮上线后故障。未读取服务器实际commit、OS和依赖清单。

## 发布前待处理

1. **超期字段提示缺失**：详情把旧日期verified字段显示“已核实”，不提示超期；卡片仅模型级日期。DeepSeek Pro参数规模/权重仍保留2026-08-05证据，而模型日期2026-10-09。应保留旧证据并明确字段超期，不统一改日期。
2. **未知分层价格误标已核实**：DeepSeek Pro标准价格已核实，但Batch、长上下文、Priority单价为空；PricingValue无条件继承pricing整体status和日期。各档无费率证据时应待复核，不能推断未公开、不适用或同标准价。位置：src/app/ai-models/[slug]/page.js:89、98、233；src/lib/model-data.mjs:867。
3. **Muse未核实能力参与推荐**：Muse Spark1.3事实字段已needs-review，但类型、生命周期、推理/编程/多模态任务仍保留旧分类并参与推荐。需确认未知分类显示，不擅删锁定目录或继承其他版本参数。
4. **地区语义错误**：DeepSeek的regions为“DeepSeek official API”；7个Mistral模型为“Mistral API / self-hosted”。这是访问/部署方式，不是地理地区，却在“地区差异”显示已核实；需改语义或待复核，不能猜地区。
5. **依赖风险未关闭**：重新只读 npm audit --json --registry=https://registry.npmjs.org，退出码1；19受影响包条目：1critical、14high、4moderate，不是19独立漏洞。Next16.2.9、sharp0.34.5进入本地standalone；生产实际版本/可利用路径未在本轮服务器侧证明。测试通过和响应头存在不等于告警已消除。升级须独立授权和回归。
6. **精确发布/回滚未锁定**：未提交工作区的HEAD d068aba577248915b616e42afe7a36b054ce2ffc不是包含当前改动的发布commit；未确认生产commit、回滚产物及具体步骤。Dockerfile的COPY . .且无.dockerignore，不宜直接从含tmp/缓存/环境文件的脏目录发布；应采用精确提交的干净构建上下文。新增配置须另行授权。

## 最新来源访问复查

node scripts/audit-model-sources.mjs 不传输出路径，未覆盖人工快照：109/147 HTTP成功且正文可读、20重定向、38本次访问待复核；145来源有历史人工记录。

同日二次核查快照为110/147、17重定向、37待复核，差异为实时访问波动。HTTP成功不等于字段重新核实；访问失败不自动撤销人工证据。未批量刷新字段/来源日期。Moonshot旧帮助中心404，Muse1.3正文仍未取得；详见 model-field-follow-up-2026-10-09.md。

## Git与临时文件

检查开始时32个tracked修改、17个untracked正式候选；无tracked删除/重命名，暂存区为空；tracked差异2246插入/348删除。本轮只新增本报告，并给旧release-check增加历史快照说明。

package.json、lockfile、全局CSS、Dockerfile、compose、Caddy示例、.gitignore无本轮差异。候选文件未发现明显密钥标记，不是全仓秘密扫描认证。

临时文件保留并排除：

- tmp中8张Git可见PNG：ai-models-desktop-1440-final.png、ai-models-logo-1440.png、ai-models-logo-390.png、ai-models-mobile-390-final.png、ai-models-release-1440.png、ai-models-release-390.png、ai-tools-brand-reference.png、ai-tools-hero-reference.png。
- 4个忽略日志：ai-models-release-dev.stderr.log、ai-models-release-dev.stdout.log、local-preview.err.log、local-preview.out.log。
- tmp/search-submit中5个忽略文件：all-urls.txt、audit-report.txt、audit.mjs、core-urls.txt、submission-preparation-report.txt。
- .next、node_modules、环境文件、浏览器缓存、验收输出不作为提交/发布文件。

本轮检查完成，未提交、推送或部署。下一步先处理明确呈现问题与依赖风险，再做精确提交的发布范围和回滚确认。
