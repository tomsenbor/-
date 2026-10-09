# 上线前问题修复与本地验收

日期：2026-10-09。承接 `site-maintenance-readiness-2026-10-09.md` 的四项呈现问题与依赖修补。仅完成本地候选修复、测试和验收；未暂存、提交、推送、部署或修改生产环境。

## 结果与范围

四项呈现问题已修复，独立只读复查未发现可复现的发布阻断问题。模型目录仍为34条、10厂商、20家族；名称、slug、详情路由、已确认价格及精确参数没有因本轮修复而替换。旧来源和核查日期保留，未将尚未确认的字段升级为 verified。

本轮使用系统调试、测试先行和完成前验证流程：先观察真实页面与数据，再写失败断言，实施最小修复，最后重新执行全部验证。已有未提交改动全部保留，未进行无关重构或格式化。

### 字段超期

- `getModelFactReview` 基于既有7/14/30天周期判断超期，保留原值、原始状态、来源和日期。
- 详情参数显示“已核实 · 核查已超期，待复核”；不以模型级最近日期替代字段证据日期。
- 卡片、表格和详情Hero增加“字段记录”汇总，明确计数对象是已有事实记录，不包括所有推导出的缺失价格层。
- 总览在服务端生成同一个 `reviewAsOf`，传入客户端卡片及表格，避免首次渲染因日期边界不同出现 hydration 状态差异。静态构建的审核时间仍是构建日，之后须按离线核查与重新构建流程刷新，未新增网页实时抓取。

### 价格分层

- `getPricingTierReview` 分别校验标准、缓存、Batch、长上下文、Priority、缓存写入与变体价格，不能继承整个 pricing 对象的 verified 状态。
- 需要展示的数值、币种、单位、sourceId及verifiedAt必须完整；0保留为有效免费价格，不把缺失值写成0。
- 长上下文及变体显示缓存价时，缓存字段也必须存在；缺失则待复核。
- 未确认单价显示“待复核”；来源日期明确标为“来源核查日期”，不暗示该空价格已被确认。
- DeepSeek Pro标准与缓存价格保留；Batch、长上下文和Priority均为待复核，没有推导费率、自动换币或创建假价格。

### 未确认分类与地区语义

- Muse Spark 1.3保留目录与 `/ai-models/muse-spark`，分类、类型、生命周期及发布渠道标为needs-review，任务清单为空。
- 未确认分类不会进入任务、类型或预览筛选；仍能按名称、厂商或家族找到。详情展示“任务分类待复核”，Meta厂商定位改为中性目录说明。
- DeepSeek Pro及7个旧Mistral记录的访问／部署文案迁入 `accessMethods`；`regions` 标为待复核，不猜测地理范围。
- 8条历史访问方式证据的来源与 `2026-08-05` 日期保留，新增说明明确其不是当前版本的完整访问资格。

### 依赖修补

- lockfile及实际安装：Next.js / eslint-config-next 16.3.8、sharp 0.35.5、PostCSS 8.5.23。
- 声明保留既有范围风格；sharp仅使用Next专属override，没有新增直接生产依赖。React、Tailwind及其他直接依赖声明不变。
- 依据：[Next.js官方发布](https://github.com/vercel/next.js/releases/tag/v16.3.8)、[sharp官方公告](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w)、[PostCSS官方公告](https://github.com/postcss/postcss/security/advisories/GHSA-fxqj-rqcc-2cmp)。完整安装过程、曾发生的EOVERRIDE及清理警告见 `site-maintenance-dependency-fix-2026-10-09.md`。
- 本轮新构建standalone独立包实际包含Next 16.3.8与sharp 0.35.5；PostCSS、baseline-browser-mapping及fflate未作为独立包出现在该目录。未据此宣称不存在编译内联代码或客户端输入风险。

## 本轮新增或进一步修改文件

| 文件 | 本轮变化 |
| --- | --- |
| src/lib/model-data.mjs | Muse待复核分类、访问方式与地区分离 |
| src/lib/model-explorer.mjs | 字段及价格层审核显示、待复核分类安全筛选 |
| src/app/ai-models/[slug]/page.js | 字段级超期提示、独立价格层状态、访问方式与未确认任务说明 |
| src/app/ai-models/page.js | 服务端统一审核日期 |
| src/components/ModelExplorer.jsx | 传递统一审核日期 |
| src/components/ModelDatabase.jsx | 卡片与表格字段记录汇总、待复核生命周期选项 |
| src/app/ai-models/ai-models.module.css | 仅新增汇总辅助文字的页面作用域样式 |
| package.json / package-lock.json | 定向依赖修补及必要锁文件链更新 |
| tests/ai-models-current-catalog.test.mjs | Muse未知类型与渠道的严格目录断言 |
| tests/ai-models-data.test.mjs | Muse生命周期待复核断言 |
| tests/ai-models-review-refresh.test.mjs | Muse任务与类型不再继承旧分类 |
| tests/ai-models-pages.test.mjs | 参数未知值真实格式化与审核状态断言 |
| tests/ai-models-classification-safety.test.mjs（新增） | 分类隔离、地区语义及旧日期保留 |
| tests/ai-models-publication-safety.test.mjs（新增） | 周期、价格分层、有效0、来源与日期、卡片／详情及hydration日期一致性 |
| tests/dependency-security.test.mjs（新增） | 官方修复下限、manifest／lock一致性 |
| docs/research/generated-ai-models-data-audit-2026-07-22.md | 重新生成现有审计汇总，保留旧文件名与真实生成日期 |
| docs/research/site-maintenance-dependency-fix-2026-10-09.md（新增） | 依赖证据、安装与保留风险 |
| docs/research/site-maintenance-readiness-2026-10-09.md | 添加后续修复说明，不覆盖历史检查结论 |
| 本报告（新增） | 本次最终验收证据与边界 |

其余工作区变更属于先前阶段，未以本轮修复名义覆盖。没有修改全局CSS、工具业务数据、首页组件、Header或部署配置。

## 当前数据口径

| 项目 | 2026-10-09结果 |
| --- | --- |
| 当前目录 / 厂商 / 家族 | 34 / 10 / 20 |
| 详情页 / 模型sitemap地址 | 34 / 35 |
| API / 开放权重 / preview | 29 / 13 / 3 |
| 已核实 / 官方未公开 / 待复核字段记录 | 645 / 276 / 94 |
| 超期字段 / 超期模型 / 结构错误 | 287 / 0 / 0 |
| 顶层事实扫描 | 1040 |
| 标准输入输出价格完整模型 | 28（不代表各分层均完整） |
| 官方来源 | 147 |

相比修复前，字段待复核86→94、超期279→287，是8条“访问方式／地区”语义拆分产生的待确认地区字段；不是批量重置日期或新增不可靠精确数据。Muse退出预览计数，4→3。已有事实记录的状态、新鲜度以及推导价格层状态是不同口径，不直接相加，不把“模型最近核查34个”说成全部字段最新。

## 实际验证

- `npm.cmd test`：267/267通过，失败与跳过0；新增20项回归断言，先用针对性失败测试暴露问题，再实施修复并全部通过。
- `npm.cmd run lint`：退出0，0 error；保留ToolExplorer.jsx第48行既有1条img warning。
- `npm.cmd run build`：Next16.3.8构建成功，251个静态产物；与244个正式canonical页面口径不同。
- `git diff --check`：通过；只保留既有LF/CRLF提示，没有批量改写。
- 独立只读专项复查：46/46通过；34模型来源引用完整、审核函数不改写数据、8条访问证据日期保留。
- `node scripts/audit-model-sources.mjs`：最终110/147 HTTP成功且正文可读，15重定向，37本次访问待复核，145条有历史人工记录。HTTP成功不等于重新核实事实；访问失败不自动撤销历史证据。
- `node scripts/check-model-freshness.mjs`：34模型、1040顶层事实、287超期字段、0过期模型、0结构错误。报告警告不作为已消除项。
- `node scripts/generate-model-audit-report.mjs docs/research/generated-ai-models-data-audit-2026-07-22.md docs/research/model-field-follow-up-source-access-2026-10-09.json`：成功；使用同日已保存的二次核查快照110/147、17重定向、37待复核。与最终实时访问的15重定向差异保留，不伪造同一快照。
- 本地最终构建全量GET：244/244路由200；每页H1为1、canonical匹配路径；379段JSON-LD均可解析。
- 页面HTML src/href引用的148个唯一静态资源GET全部200，无资源404。另抽查4个实际图片优化URL，均200、image/webp且非空；没有声称全部srcset候选均已逐一检查。
- `/ai-models/compare` 为404，未新增独立对比路由；35个模型sitemap地址包含34个实际详情。
- 首页SSR排除script/RSC序列化后：10真实语义卡、10唯一工具详情链接、名称最大重复1、装饰副本0。
- 首页挂载后：60视觉卡、10真实链接、50隐藏且inert的div副本，副本链接0；1440及390px无页面级横向滚动。
- 本地首页原HTML173444字节，压缩估算31559字节；模型总览541625字节，gzip估算56032字节。压缩为本地gzip计算，不代表生产CDN传输测量，持续观察体积而不删除可索引内容。

## 浏览器验收

验收对象是本轮最终构建的本机3002端口，不是原3001旧预览，也不是生产站。验收后停止本轮临时服务，没有停止未知或原预览进程。

- 1440px：表格34行均有字段记录提示，横向滚动限于表格容器；卡片、名称搜索、待复核生命周期筛选、任务筛选和双模型对比正常。
- 待复核筛选只显示Muse；推理任务显示22个候选且不包含Muse。Muse详情显示任务分类待复核。
- 390px：卡片34条可读取，待复核抽屉筛选出Muse且正常关闭；卡片、Muse详情、DeepSeek价格DOM及首页均无页面级横向滚动，实际innerWidth390。
- DeepSeek Pro详情：旧2026-08-05参数与访问方式显示超期；3个缺失价格层为待复核，标准、缓存及已核实变体保留。
- 验收页面Logo破损0；成功验收标签累计应用console error/warn 0，无hydration mismatch日志。
- 浏览器曾发生一次网络挂起及截图/输入命令超时，改用同一浏览器的新临时标签并显示本地验收页后完成；未改网络、安全或浏览器登录配置。错误页不作为应用错误统计。
- 未逐页人工视觉检查244页，未重跑首页五断点完整循环或CLS数值性能测量；不能据此宣称全站性能认证。

截图保存在仓库外的Codex可视化目录，不纳入Git：

- `C:/Users/Admin（无密码）/.codex/visualizations/2026/07/21/019f84fb-4584-7513-b4da-b07590a15570/publication-fix-pricing-1440.jpg`
- `C:/Users/Admin（无密码）/.codex/visualizations/2026/07/21/019f84fb-4584-7513-b4da-b07590a15570/publication-fix-mobile-390.jpg`

## 保留风险与发布条件

1. 94个待复核及287个超期字段仍需证据核查；37个来源当次访问受限。没有因为页面呈现修复而宣布数据全部确认。
2. 全依赖树audit仍为14个受影响包条目（0critical、10high、4moderate）；生产声明树仍有2moderate。Next、sharp、PostCSS不再出现在本次告警中，但不代表全部依赖风险清零。详见依赖报告。
3. 本次Windows本地构建和实际图片回归通过，尚未运行Node22-Alpine/Linux musl生产容器；需要部署前兼容性回归。旧sharp安装临时目录EPERM未手动清理。
4. 本地候选未提交，HEAD仍为d068aba577248915b616e42afe7a36b054ce2ffc；该HEAD不包含本轮工作区修复。暂存区为空，无tracked删除/重命名。
5. 既有tmp截图、日志、搜索验收文件均保留且不纳入发布；.next、node_modules及环境文件不属于提交范围。本轮不新建部署配置，仍需精确提交、干净构建上下文、生产版本与回滚对象确认。
6. 本轮没有重新认证生产服务器的版本、容器或依赖清单，未部署任何修补。生产站安全状态不能由本地结果代替。

本轮本地修复与验收完成。正式提交和生产部署须在上述发布范围与兼容性检查后单独确认。
