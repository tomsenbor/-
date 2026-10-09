# 全站本地浏览器与生成产物验收

核查日期：2026-10-09。对象是本地未提交工作区的最终构建，不是当前生产站。

## 环境与范围

- 项目：`D:\C盘迁移文件\Documents\AI效率工具库\ai-tool-guide`。
- 使用原有 `npm.cmd run build`，最终251个静态产物；`npm.cmd run start -- --hostname 127.0.0.1`，端口3001，仅绑定回环地址。
- 内置浏览器1440×1000和390×844；另检查首页1280、1024、768断点。
- 服务启动有既有standalone提示，但实际本地HTTP与交互可访问；本轮未更改启动/部署配置。
- HTTP全量检查与实际浏览器交互/视觉检查分别记录，不能把前者当作244页逐页人工视觉验收。

## 最终生成产物全量检查

| 检查 | 结果 |
| --- | --- |
| 实际canonical页面 | 244/244 HTTP 200 |
| H1、title、description、canonical | 每页各1个；canonical全部与正式路径一致 |
| 少于70字符的description | 0 |
| 重复title / description | 0 / 0 |
| JSON-LD | 379段，全部可解析 |
| sitemap | HTTP 200，244个唯一URL，与构建的正式页面集合完全一致 |
| 构建manifest | 251条静态产物，正式canonical集合244；无缺失或额外正式页 |
| 站内链接 / 锚点 | 8569处 / 2209处；失效链接0，缺少目标id为0 |
| 页面引用资源 | 257个唯一资源（含7个样式URL），全部GET 200，下载总计9,894,560 bytes |
| 永久跳转 | 18/18通过；旧视频URL返回308并到达正式页 |
| 不存在的slug / compare等路径 | 11/11按预期404；不生成`/ai-models/compare` |
| 模型来源一致性 | 34/34详情页sourceIds、URL、标题和数量与数据一致 |
| robots | HTTP 200 |
| 修复的分类学习入口 | 9/9指向真实`/guides#assistant` |

检查排除了HTML内的RSC传输文本，避免把序列化payload误当第二组语义卡片。HTTP并发最多8。

## 桌面与手机代表页面

1440和390均实际查看了以下12页的截图与DOM宽度：

- `/templates`、`/about`、`/contact`、`/privacy`、`/methodology`、`/free-ai-tools`。
- `/ai-tools`、`/ai-tools/chatgpt`。
- `/guides/category/ai-writing`、`/guides/chatgpt-beginner-guide`。
- `/compare/gemini-vs-chatgpt`、`/videos/chatgpt-3min-guide`。

另验收首页、`/guides`共享列表和`/ai-models`。这些页面未见破损图片或页面级横向滚动。带垂直滚动条的桌面视口innerWidth1440、clientWidth/scrollWidth均1425；手机innerWidth390、clientWidth/scrollWidth均375。15px差值是浏览器滚动条，不是页面溢出。

模型详情桌面抽查11页，覆盖10个厂商及Llama标识边界：

`gpt-6-sol`、`claude-haiku-5-5`、`gemini-3-8-flash`、`deepseek-v4-pro`、`qwen3-8-max`、`muse-spark`、`llama-4-scout`、`grok-build-0-1`、`mistral-large-4`、`kimi-k3`、`glm-5-3-flash`。

右侧目录、厂商Logo、来源入口及字段核查状态可见，桌面未见溢出。Kimi手机详情也实际查看；Haiku长上下文、缓存写入和Batch，Qwen不同部署地区/CNY币种与Batch File/Chat区别已读取页面展示内容。不把Llama下载ID显示为托管API ID，不把Mistral待发布权重显示为已开放，不从旧Muse版本补参数。

## 本次浏览器发现并局部修复的三处问题

1. 教程列表：640px单列规则被全局CSS中后置1024px双列规则覆盖。新建`GuideListShowcase.module.css`，用组件作用域选择器恢复≤640px单列，不修改global CSS；桌面仍为两列。390px精选与普通网格实测均为324.312px一列。
2. 对比页：桌面`!important`使移动端`display:block`和目录`display:none`失效。只为现有≤900px的四项覆盖补齐优先级；390px正文335px、目录none，1440px目录block，桌面布局未改变。
3. 模型表格：外层CSS Grid的默认auto轨道被表格固有宽度撑大，页面clip掩盖了溢出，表格实际不能在小容器内滚动。只给`.contentShell`增加`grid-template-columns:minmax(0,1fr)`。390px最终表格约1215.3px、滚动容器297px（client295px）、34行；方向键将scrollLeft从0推进40px，页面client/scrollWidth保持375px。

三项均先写失败测试再最小修复：首组0/3→3/3，最后3/4→4/4。不是缩小表格、隐藏正文或更改页面结构。

## 模型库交互

- Hero桌面一行、手机`找到适合你的 / AI 模型`两行；input透明、无自身边框/阴影；外层focus-within有青色边框与柔和光晕。
- Hero统计34模型、10厂商、20家族、6任务，由当前数据派生。
- 搜索Kimi得到1条；无关搜索词得到0条并展示可恢复的无结果状态。
- Moonshot厂商、Kimi家族各1条；已确认API筛选29条，Preview4条，图像输入28条。
- CNY价格≤1的输入档位筛选得到Qwen3.8 Flash、GLM-5.3-Flash共2条；清除条件恢复34条，不混合美元和人民币排序/筛选。
- 卡片默认；切换表格34行。手机筛选抽屉可关闭，厂商结果按钮显示1并应用到页面。
- 对比1项时开始按钮禁用；2项可打开页内对比，最多4项；第5个加入操作被禁用；移除、清空、关闭有效。
- 手机对比栏简写数量；对比面板局部宽表可以滚动、不撑开页面。
- FAQ展开/折叠有效；测试没有虚构综合分数或新compare路由。

## 首页轮播

- SSR：10张真实语义卡、10个唯一工具详情链接、每个工具名称一次、3条预留轨道；没有SSR装饰卡。
- 客户端挂载：60张视觉卡，其中50张装饰副本，无href，aria-hidden/inert且不可聚焦。
- 保留右/左/右、28/32/36秒、18px间距。实际鼠标放入第二轨后该轨paused，移到外部后三轨恢复running。
- 1440/1280：三轨；1024/768：两轨；390：一轨可手动滑动且不自动播放。这是原有响应式规则，本轮未改全局样式。
- 1440px以4秒间隔抽样10次，实际约36.48秒，跨越最长循环周期；每轨每次均有4–5张可见卡，无整轨空白，轨道位置稳定。边缘可能处于正常18px卡片间隔，不能把边缘间隔判为空白循环。
- 首次SSR静态卡可见，其他轨道保留空间；客户端完成后启用副本与动画，观察中未见明显页面跳动。

## 体积、错误和证据边界

最终实际HTTP响应（不是估算）：

| 页面 | 未压缩HTML | gzip响应 |
| --- | --- | --- |
| `/ai-models` | 490,973 bytes | 47,920 bytes |
| `/` | 174,747 bytes | 31,671 bytes |

模型库DOM抽样桌面2364、手机2352个节点。没有本轮修复前首页HTML可靠快照，不能制造前后节省百分比。当前gzip传输可接受，但DOM与渲染耗时应在生产真实用户环境持续观察，不为缩源码删除可索引内容。

- 浏览器采集console error / warn为空，未见hydration mismatch；257引用资源全部200。
- 没有可用的CLS逐帧数值采集；观察未见明显跳动不等于CLS=0，不提供伪造指标。实际设备/网络/屏幕阅读器全量验证未做。
- 超长模型库390px整页截图捕获失败，改为成功的视口截图；不把截图失败描述为页面故障。
- 重新Build期间本地服务短暂停止，曾得到ECONNREFUSED；最终启动后的全量复验全部成功，不混入页面错误统计。

## 截图

截图存放在工作区外的允许可视化目录，不进入Git发布候选：

- `C:\Users\Admin（无密码）\.codex\visualizations\2026\07\21\019f84fb-4584-7513-b4da-b07590a15570\site-maintenance-1440-2026-10-09.jpg`（74,239 bytes）。
- `C:\Users\Admin（无密码）\.codex\visualizations\2026\07\21\019f84fb-4584-7513-b4da-b07590a15570\site-maintenance-390-2026-10-09.jpg`（30,635 bytes）。

结论：本地功能、生成路径、代表页面响应式和资源检查通过；不代表已部署或搜索平台已更新。
