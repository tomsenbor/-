# SDD ledger — plan: docs/superpowers/plans/2026-10-09-site-maintenance.md

目标：按照执行顺序本地完成Tasks1–9；上线前用户确认，中途不要求审批。禁止自动执行Task10。

## 执行约束与预检

- BASE：d068aba；初始16个tracked文件修改全部保留，不提交。
- Ruling: 计划“本轮仅新增计划”是前一轮编写计划的范围；当前用户已明确授权执行，因此可实施Tasks1–9；Task10仍需单独授权。错误成本：若误读会超出本地范围，故严格不提交/推送/部署。
- Ruling: 当前带有此前模型/SEO修改的本地checkout为任务输入；不创建空白worktree丢失这些修改，不改分支，不强制重置。用持久文档账本替代依赖commit的skill helper；错误成本为共享编辑风险，限定只有root修改共享数据。
- Ruling: 用户要求按顺序执行；子任务只并行官方资料/独立审查，代码实现仍由root按任务顺序执行。
- Pre-flight Task2→Task6：完整tool/guide/model route集合供内链审计使用；不能继续用基础site-data计数。
- Pre-flight Task3→Task4/5/7：当前目录和slug先确定，再回填字段和核查时间；统计/路由/筛选均消费当前数组。
- Pre-flight Task4→Task5：字段日期必须来自逐项确认，不由模型日期推导；audit report的asOf必须是真实当日。
- Pre-flight Task7→Task8：浏览器使用生产模式本地产物；最终代码变化后重新Build并复查受影响页。
- Ruling: 发布旧URL与模型官方API ID不是同一标识；已发布事实与替代关系分别记录，不能合并别名或凭旧registry note刷新日期。
- Task 2: Ruling: 用实际子进程import验证无报告写入，替代计划中的源码正则安全预检；仅拦截fs写入以防旧脚本覆盖已有报告，断言真实import结果、stdout和报告内容/mtime。原因：行为测试比源文本更强；错误成本为测试隔离不足，故不运行旧CLI且检查报告未变。
- Previous goal turn: progress — 完善计划的完整分类路由、生成资源、页面redirect和安全import预检，改变Task2的实际执行方式；本次恢复实施，不再停留于计划。

## 进度

- Task 1: complete — 实际执行Git基线、完整数据统计、生产7个公开路径GET、npm.cmd test 169/169、lint 0error/1既有warning。见site-maintenance-baseline-2026-10-09.md。
- Task 2: complete — import副作用测试先失败1/1，再变绿；接口/完整覆盖测试先16项失败，再17/17通过；实际报告暴露教程分类误报，追加回归测试先17通过/1失败，再18/18通过。最终npm.cmd test 187/187，lint 0error/1既有ToolExplorer warning，git diff --check通过（仅LF/CRLF提示）。CLI报告覆盖246路由、100工具、51教程、36模型，errors=0/warnings=0；生成至site-maintenance-site-audit-2026-10-09.md，未覆盖外层旧报告。
- Task 2: Ruling: 为无副作用测试与CLI输出隔离，额外导出runSiteAudit/collectAuditRedirects/routeToPageFile，并允许CLI指定报告路径；没有新增站点路由或改动业务数据。错误成本为审计接口后续维护，当前18项行为测试覆盖。
- Task 3: complete — 当前目录/路由测试先23项中11项失败，再23/23；追加DeepSeek sources/sourceIds一致性回归先16通过/1失败，再通过。最终计划4文件专项55/55，全量197/197，lint 0error/1既有ToolExplorer warning，git diff --check通过。当前34模型/10厂商/34详情/35模型sitemap URL；前后目录和生产旧URL证据见site-maintenance-catalog-2026-10-09.md。参数价格仍由Task4处理，当前不具备上线交付条件。
- Task 3: Ruling: 官方Codex迁移ID为gpt-6-sol，而本站保留阅读slug /gpt-6-sol 的当前记录ID为gpt-6.1-sol；保留生产旧URL至当前Sol产品线的阅读跳转，但显式记录不是API alias。错误成本为混淆迁移目标，故单独字段和测试约束。
- Task 3: Ruling: 全量测试13处旧目录数量/历史fixture与官方生命周期修正冲突；仅将数量改为动态路由一致性、历史记录允许归档并保留不倒退的来源日期，搜索/Logo使用当前型号。手工34项精确目录断言继续保留，未删除结构、来源、文件或跳转断言。错误成本为测试变弱，精确目录和生命周期专项共同补足。
- Task 4: complete — Kimi/Llama首组8项先失败后通过；OpenAI/Anthropic/Google/DeepSeek/Mistral/xAI价格与来源逐组先失败再回填；最后Qwen/GLM/价格档位/派生核查摘要新增4项先8通过/4失败，再12/12。计划4文件加pricing/audit专项67/67，全量216/216；现有新鲜度脚本结构错误0、模型过期0（字段周期问题交Task5，不宣称字段均新鲜）。当前34模型/10厂商/20家族/29已确认API/28标准价格完整；官方字段560已核实、368未公开、79待复核；来源109。真实证据与冲突已写官方审计文档Oct9附录。
- Task 4: Ruling: Llama下载Core ID不是托管API ID，必要的needs-review身份结构验证先测试后小改freshness脚本；不编造API。必要专家数/download字段与价格variants/显式缓存格式器只影响数据表达，详情版式/全局CSS不改。
- Task 4: Ruling: Muse1.3本次正文读取受限，计划中“可用当前首页证据”的假定未成立；保留已确认目录名称/slug，但撤回未成功复核字段和来源的verified声明，全部对应字段needs-review。旧测试改为诚实边界断言，另保留新版能力不从1.1外推的测试；不是删除测试或改数据制造通过。此项上线前需透明接受或人工补证。
- Task 4: Ruling: GLM仅标1M/128K，精确value保持null并用带来源日期方法的officialDisplayValue展示；不擅自推十进制/二进制整数。Qwen所有区域正文价表为CNY（含新加坡），未换算；Plus东京官方价冲突保留待复核。促销、时段、地区、Batch File/Chat独立，不覆盖Standard。
- Task 4: Ruling: 少数历史fixture仍期待Sep23、通用Claude源、未公开Sol发布日或全部来源verified，与专属官方正文/访问受限事实冲突；更新为具体source/date与unknown断言。34项精确目录及结构来源测试未弱化，未知字段不跟随模型日期刷新。
- Task 5: complete — 历史人工记录不掩盖404/受限、真实audit日期、价格档位7天周期、公用过期统计等测试先失败后通过；专项24/24。实际来源检查109条：75 HTTP成功且有可读正文、16跳转、34本次访问待复核；历史人工记录107不能代表本次读取。新鲜度34模型/1032顶层字段：0模型超期、427字段超期、0结构错误。生成报告附真实网络JSON，不能用模型级日期掩盖旧字段或把自动访问当事实确认。
- Task 5: Ruling: 增加getModelFieldReviewPeriod/isModelFieldOverdue作为共享周期函数，overview过期统计改为实际字段而非模型数量；报告生成日期采用实际asOf，CLI可附本次访问JSON。未知/未公开字段也可能超期，不为了显示0刷新日期。
- Task 6: complete — 初验实际GET覆盖244个canonical页面、379个JSON-LD、257个资源、17条跳转、34模型来源一致性；找到9个分类页失效锚点、4页短描述和1个视频别名重复200。三组均先失败测试，再最小修复：学习入口明确跳/guides#assistant；四页只改与正文一致的metadata；视频旧URL改永久跳转、移除额外staticParam并规范canonical。58项内链/内容/SEO/轮播专项通过。只读依赖报告见site-maintenance-security-2026-10-09.md，不升级依赖。修后产物复验由Task7记录。
- Task 6: Ruling: GuideListShowcase.jsx、四个静态页metadata及videos/[slug]/page.js不预设在文件地图中，但属于计划Task6“真实缺陷修所属文件”；不改页面结构/布局、全局CSS或视频资源。为避免重复内容额外移除1个别名静态页面，Build从收尾前252变251，canonical总数244不变。
- Task 7: complete — 1440/390代表页面与10厂商详情、模型搜索/筛选/表格/抽屉/2–4对比/FAQ、首页五断点和hover均实测。实际手机浏览器另发现3处局部级联缺陷：教程列表单列被后置全局双列覆盖、compare手机被desktop!important覆盖、模型宽表格撑大外层auto gridtrack。先失败测试0/3→3/3及3/4→4/4，再最小CSS Module/现有局部规则修复。最终实测手机表格1215px、容器297px、方向键横滚40px、页面宽度375px不溢出；桌面布局保留。详见browser-acceptance报告；CLS数值未测，不宣称0。
- Task 8: complete — 最后业务修改后重新npm.cmd test 234/234、lint 0error/1既有warning、Build251/251；git diff --check通过。实际GET244正式页、379JSON-LD、257资源、8569内链/2209锚点、18redirect均通过，11无效URL404；sitemap244和构建正式集合一致。新鲜度414字段提醒/0结构错误，来源最新69/109可读正文结果保留，不隐去风险。
- Task 9: complete — 新增browser-acceptance与release-check报告，完整46候选文件清单（32tracked+14新增）、8个tmp PNG排除，截图在工作区外；HEAD d068aba、暂存区为空。本地上线前交付完成，风险与后续另案/授权边界明确，不声称已上线。
- Task 10: outside current authorization。

## 证据边界

- 生产HTTP安全头已存在，不能继续声称缺失。
- Task1基线快照的生产与本地sitemap为243/246；最终本地正式URL为244，未读取服务器commit，不宣称本地已部署。
- tmp PNG完整Git清单为8项，计划9项计数予以更正；不删除任何临时文件。
- 收尾独立复审补足Muse所有事实字段未知状态、长上下文缓存/Batch展示、来源状态标签、GitHub/HTTPS允许边界和币种分组；Grok Build集群不等于专用US端点附加费。各项先失败测试后变绿，没有Critical或剩余Important发现；统计/两条Anthropic文档链接已同步。
- 收尾前完整验证：npm.cmd test 230/230；lint 0error/1既有ToolExplorer warning；Build 251静态产物；git diff --check通过。Node测试还有既有MODULE_TYPELESS_PACKAGE_JSON提示，不为消除提示修改package.json。
- 最后一次来源网络复核（不等于事实人工核查）：109条中69 HTTP成功且有可读正文、14跳转、40访问待复核；历史107人工记录分开。新鲜度1032顶层事实、414字段超过周期、模型级超期0、结构错误0。统计560核实/356官方未公开/91待复核，未知旧字段未伪刷新。
- Task7局部修复独立复审：无Critical/Important；PostCSS声明优先级测试只约束作用域规则，不替代实际computed-style验收。没有修改全局CSS/依赖/部署文件；页面结构和工具内容不变。
- 最终完整验证已更新为234/234；230/230、233/233是收尾过程中较早快照。当前本地预览session20442，仅绑定127.0.0.1:3001；提交/推送/部署均未执行。
