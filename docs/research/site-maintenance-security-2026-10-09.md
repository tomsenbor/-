# 依赖与生产攻击路径只读复核

日期：2026-10-09。范围：当前本地 lockfile、Next production standalone 构建及源码；不是当前生产服务器版本认证。没有升级依赖，没有修改 package.json、lockfile 或部署配置。

## 实际命令与口径

- 默认 registry 的 `npm.cmd audit --json` 返回华为镜像 405 Method Not Allowed，不能解释成“没有漏洞”。
- 使用 `npm.cmd audit --json --registry=https://registry.npmjs.org` 完成只读复核，退出码1表示发现风险。
- npm报告涉及19个包：1 critical、14 high、4 moderate。这是受影响包计数，不是19个互不重复的漏洞；间接依赖传播会重复计入。
- Next.js实际版本16.2.9，sharp实际版本0.34.5，二者进入本地standalone。仅声明在dependencies不代表每个包都进入服务器产物；客户端打包也不等于服务器部署依赖。

## 风险分类与优先级

### P1：优先单独评估并升级Next.js及其生产依赖

尚未证明当前Linux生产网站存在可利用路径，但框架生产依赖被报告高风险，不应据“没有发现入口”永久忽略。

| 官方披露 | 利用前提与本地检查 | 官方修复 |
| --- | --- | --- |
| [Windows命令执行](https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36) | Windows宿主且未启用Cache Components。本地Windows预览符合宿主条件，须保持仅本机访问；现有Dockerfile使用node:22-alpine，Linux不满足此特定宿主前提。未读取当前生产实际OS/版本 | 16.3.3 |
| [AVIF处理命令执行](https://github.com/vercel/next.js/security/advisories/GHSA-2xp9-vwfh-vxw4) | 攻击者控制的AVIF进入sharp图片处理。源码未发现上传入口或远程图片白名单，public未发现AVIF；尚无实际入口证据。配置输出WebP不能单独证明输入安全 | 16.3.3 |
| [next/og注入](https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j) | 未受信任SVG属性/样式进入ImageResponse。源码未使用ImageResponse/next/og，没有找到对应输入通道 | 16.3.6 |

[16.3.8官方发布](https://github.com/vercel/next.js/releases/tag/v16.3.8)可作为后续同major升级的评估候选，不代表本轮已安装或已验证。当前16.2.9的`^16.2.9`范围可以接纳16.3.x，但lockfile必须实际更新，eslint-config-next应与Next对齐。最终升级版本须在实施时重新核查。

- 其余Next公告所涉Server Actions、middleware/proxy、i18n、自定义server、特定Pages Router/根catch-all、开发MCP等条件：当前源码未发现相应生产入口，Server Actions产物清单为空；`next dev`风险不应混同当前production standalone。
- Next升级回归重点：首页轮播SSR/hydration、所有静态详情生成、next/image、路由重定向、SEO/canonical/JSON-LD/sitemap、CSP及移动端交互。
- sharp由Next间接引入。必须按对应官方修复依赖版本/产物确认，不能只改顶层框架版本就宣称消除全部风险。

### 非生产服务器风险或未发现输入路径

| 包及实际版本 | 归属／产物检查 | 处理边界 |
| --- | --- | --- |
| postcss 8.5.15 | 直接dev声明；lock存在生产链标记；standalone未包含 | CSS构建输入路径，没有网站上传CSS入口；升级需回归Tailwind输出 |
| nanoid 3.3.12、source-map-js 1.2.1、baseline-browser-mapping 2.10.37 | 间接依赖；standalone对应独立包未包含 | Next内部compiled/vendor版本未逐个识别，不作绝对排除 |
| fflate 0.6.10 | three-stdlib间接生产依赖；standalone未包含，可能进入客户端 | 漏洞涉及不可信归档/ZIP处理；当前首页场景未发现用户归档输入，客户端仍应随依赖升级复核 |
| @next/eslint-plugin-next 16.2.9、eslint-config-next 16.2.9 | dev，后者为直接依赖 | 与Next一起对齐，不采用npm自动建议降级14.2.35 |
| brace-expansion 1.1.15/5.0.6、braces 3.0.3、chokidar 3.6.0、fast-glob 3.3.1/3.3.3、micromatch 4.0.8 | 间接dev | glob/构建/监测输入；未发现公网请求输入这些管道 |
| browserslist 4.28.2、js-yaml 4.2.0、postcss-nested 6.2.0、postcss-selector-parser 6.1.4 | 间接dev | CSS/YAML构建工具；需在开发和CI中避免未受信任输入 |
| tailwindcss 3.4.17 | 直接dev | npm建议4.3.3为major升级，会影响全站CSS；不能在本轮顺手升级 |

## 后续执行建议（需要另行授权）

1. 独立分支/明确补丁范围评估Next16.3.x、对应eslint-config-next和sharp修复链；先验证同major最小升级。
2. 重新audit并验证standalone实际版本，执行全量测试、Lint、Build和生产模式浏览器回归；确认无缺陷再请求发布。
3. 单独处理剩余构建依赖，优先同major兼容修补；Tailwind4迁移另立阶段，不借安全审计扩大UI修改范围。

本轮没有运行audit fix、audit fix --force、npm update，也没有安装、提交、推送或部署。无法证明所有告警均无生产风险；生产OS、服务器依赖版本与不常用输入路径仍需发布前专项核对。
