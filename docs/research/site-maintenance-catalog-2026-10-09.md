# 当前模型目录调整 — 2026-10-09

本文件记录Task3目录差异，不将目录核查等同于所有参数价格的当日复核。

## 前后差异

|记录|任务前|任务后|依据与说明|
|---|---|---|---|
|GPT-5.3-Codex|当前目录|deprecated归档；保留已发布URL跳转|[官方弃用页](https://developers.openai.com/api/docs/deprecations)：2026-10-01弃用、2027-04-01关闭，官方迁移ID gpt-6-sol。本站跳转阅读目标的实际ID为gpt-6.1-sol，不把二者登记成alias。|
|Claude Sonnet 5|当前目录|Legacy归档；仍可用，非Shutdown|[官方模型页](https://platform.claude.com/docs/en/models/sonnet-5/overview)：Active (Legacy)，推荐迁移Sonnet 5.5。|
|Claude Haiku 4.5|当前目录|Legacy归档；仍可用，非Shutdown|[官方模型页](https://platform.claude.com/docs/en/models/haiku-4-5/overview)：Active (Legacy)，推荐迁移Haiku 5.5；“not sooner than”不是确定关闭日。|
|DeepSeek V4 Pro|被归档且有旧跳转|恢复stable/GA当前记录与详情；撤销冲突跳转|[官方更新日志](https://api-docs.deepseek.com/updates/)、[Lists Models](https://api-docs.deepseek.com/api/list-models/)、[价格目录](https://api-docs.deepseek.com/quick_start/pricing/)仍提供Pro；2026-08-13 GA，2026-09-14后继续服务。|
|Claude Mythos 5.1|API可用未注明门槛|保持当前API，注明组织验证门槛|[专属模型页](https://platform.claude.com/docs/en/models/mythos-5-1/overview)明确要求verified organization。|

数量：36−3+1=34个当前模型；10个厂商；34个当前详情；模型sitemap为35条（总览1+详情34）。不新增compare路由。已有其他归档不删除；完整归档当前25条。Task4逐项参数复核可能改变API/开放权重统计，不将Task3中间统计当成最终值。

## 当前目录（完整）

- OpenAI（5）：GPT-6 Astra、GPT-6.1 Sol、GPT-6 Luna、gpt-oss-120b、gpt-oss-20b。
- Anthropic（5）：Claude Opus 5.5、Claude Fable 5.1、Claude Mythos 5.1、Claude Sonnet 5.5、Claude Haiku 5.5。
- Google（3）：Gemini 3.8 Flash、Gemini 3.1 Pro Preview、Gemini 3.5 Flash-Lite。
- DeepSeek（2）：DeepSeek V4.1 Flash、DeepSeek V4 Pro。
- Alibaba Cloud（3）：Qwen3.8 Max、Qwen3.8 Flash、Qwen3.7 Plus。
- Meta（3）：Muse Spark 1.3、Llama 4 Scout、Llama 4 Maverick。
- xAI（2）：Grok 4.7、Grok Build 0.1。
- Mistral AI（8）：Mistral Large 4、Mistral Medium 3.5、Mistral Small 4、Mistral Large 3、Ministral 3 14B、Ministral 3 8B、Ministral 3 3B、Codestral 25.08。
- Moonshot AI（1）：Kimi K3。
- Zhipu AI（2）：GLM-5.3、GLM-5.3-Flash。

## 已发布旧URL证据

2026-10-09北京时间13:30:06，只读GET、未跟随跳转：

|路径|生产响应|标题/canonical|本地处理|
|---|---|---|---|
|/ai-models/gpt-5-3-codex|200、无Location|正确模型标题、自指canonical|永久阅读跳转至/gpt-6-sol|
|/ai-models/claude-sonnet-5|200、无Location|正确模型标题、自指canonical|永久跳转至/claude-sonnet-5-5|
|/ai-models/claude-haiku-4-5|200、无Location|正确模型标题、自指canonical|永久跳转至/claude-haiku-5-5|
|/ai-models/deepseek-v4-pro|308、Location指向/deepseek-v4-1-flash|当前是旧跳转，不证明历史200|恢复当前详情，移除本地冲突跳转|

所有跳转由已有next.config.mjs消费归档记录，Task3未扩大部署配置。当前canonical不能兼任redirect source；替代链必须到达当前记录且无环。

## 文件与回退边界

Task3数据变更限于model-data.mjs、model-sources.mjs；测试覆盖current-catalog、crawl-metadata，并同步data/audit-scripts/latest-update/logo/official-data/pages/review-refresh中的旧目录fixture。工作区已有其他改动全部保留。精确代码差异可由本地git diff逐项审查，未提交任何checkpoint；回退只针对上述目录补丁，不重置文件。

## 验证

- 先失败：23项目录/路由专项中11项失败；sources缓存一致性新增断言16通过/1失败。
- 最终4文件专项：55/55。
- 最终全量：197/197。
- Lint：0 error，1条ToolExplorer既有img warning。
- diff检查：退出0，仅既有LF/CRLF提示，未转换行尾。
- Build与浏览器：留在Task7/8，不以单元测试替代产物验收。
