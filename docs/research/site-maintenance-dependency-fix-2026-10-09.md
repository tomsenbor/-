# 依赖安全最小修补记录

日期：2026-10-09。范围：本地 Next.js 16、配套 ESLint 集成及必要的 sharp/PostCSS 修复链。保留既有工作区改动；不修改 UI、模型数据、全局 CSS、路由、SEO 或部署配置；没有提交、推送或部署。此记录不认证线上服务器版本或所有可利用路径。

## 修补前实际证据

- 已读取 README、package.json、package-lock.json、next.config.mjs、Dockerfile、现有测试和 `site-maintenance-security-2026-10-09.md`。
- `npm.cmd audit --json --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=15000` 实际返回退出码 1：19 个受影响包条目，critical 1 / high 14 / moderate 4。这不是 19 个独立漏洞。
- 原 lockfile：Next.js 16.2.9、eslint-config-next 16.2.9、sharp 0.34.5、PostCSS 8.5.15。当前本机 Node.js 24.16.0、npm 11.13.0；Dockerfile 声明 `node:22-alpine`，未读取实际线上容器版本。
- 最初普通沙箱查询官方 npm 域名返回 ENOTFOUND；随后在允许的本机环境通过官方注册表完成 audit / view。前一个错误不计为安全检查通过。
- 新增 `tests/dependency-security.test.mjs` 后先实际运行：4 项中 1 通过、3 按预期失败，分别指出 Next.js <16.3.8、sharp <0.35.5、PostCSS <8.5.23；不是语法或环境失败。

## 官方版本与已确认方案

| 目标 | 最小修复范围与原因 | 本轮声明 |
| --- | --- | --- |
| Next.js | 本次官方 audit 的直接公告范围最高为 `<16.3.8`；[16.3.8 官方发布](https://github.com/vercel/next.js/releases/tag/v16.3.8)列出图片 SSRF、缓存、元数据和开发 MCP 修复 | `^16.3.8`，保持 Next 16 |
| eslint-config-next | 官方注册表存在 16.3.8，要求 ESLint >=9；与 Next.js 集成版本对齐 | `^16.3.8` |
| sharp | [官方 librsvg 公告](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w)规定修复下限 0.35.5；同时高于旧 libvips/libheif 告警的修复下限 | 仅 `overrides.next.sharp: ^0.35.5`，无新增直接生产依赖 |
| PostCSS | [官方公告](https://github.com/postcss/postcss/security/advisories/GHSA-fxqj-rqcc-2cmp)规定 <=8.5.22 受影响、8.5.23 修复；原全局 override 可覆盖 Next 自带精确修复版本，audit 的 effects 包含 Next | dev 声明与既有全局 override 同步改为 `^8.5.23` |

[Next 16.3.8 官方 package.json](https://raw.githubusercontent.com/vercel/next.js/v16.3.8/packages/next/package.json)及实际 `npm.cmd view` 一致：sharp 范围 `^0.35.4`、PostCSS 8.5.23、Node >=20.9.0。Next 专属 sharp override 把最低可接受版本提高到安全下限，不强制添加另一条直接生产链。sharp 0.35.5 的 Node 要求同为 >=20.9.0。

[sharp 0.35.5 官方发布](https://github.com/lovell/sharp/releases/tag/v0.35.5)关联 [sharp-libvips 1.3.4](https://github.com/lovell/sharp-libvips/releases/tag/v1.3.4)，后者列出 librsvg 2.63.2、libheif 1.23.5 和 libvips 8.18.7。此信息说明官方预编译修复链，实际安装和产物仍需核对。

没有修改 Tailwind、React、three 等其余依赖声明；不以 audit 总计归零为目标扩大范围，不采用 npm 推荐的 eslint-config-next 14 降级或 Tailwind 4 迁移。

## 实际安装与复核

安装均使用官方注册表和 `--no-audit --no-fund --fetch-retries=0 --fetch-timeout=30000`，不是 audit fix、--force 或 npm update。

1. 首次按已确认范围执行普通 `npm.cmd install`，退出 0、changed 12 packages；实际解析到 Next/eslint 16.4.0 和 PostCSS 8.5.29。已识别并纠正，没有把未核查的更高版本留在交付中。
2. 经确认用 `npm.cmd install next@16.3.8 --save-exact=false --save-prefix=^` 定向回到 Next 16.3.8，退出 0。
3. 尝试 `npm.cmd install --save-dev eslint-config-next@16.3.8 postcss@8.5.23 --save-exact=false --save-prefix=^`，因精确 PostCSS 请求与 `^8.5.23` override 规格不一致，实际退出 1、EOVERRIDE。随后暂时同步 direct/override 为精确 8.5.23，再用 `npm.cmd install --save-dev eslint-config-next@16.3.8 --save-exact=false --save-prefix=^` 完成安装，退出 0。没有使用 force 或绕过 override。
4. 恢复已确认的全部 `^` 声明，用 `npm.cmd install --package-lock-only --ignore-scripts --no-audit --no-fund --offline` 仅同步 lockfile 根元数据，退出 0；最终没有保留临时精确声明。

| 包 | 最终 lockfile | 实际 node_modules |
| --- | --- | --- |
| next / @next/env | 16.3.8 | 16.3.8 |
| eslint-config-next / @next/eslint-plugin-next | 16.3.8 | 16.3.8 |
| PostCSS | 8.5.23 | 8.5.23 |
| sharp | 0.35.5 | 0.35.5 |

- `node --test tests/dependency-security.test.mjs`：最终 4/4 通过、0 失败/跳过，原 3 个失败检查均已变绿。
- `npm.cmd ls next eslint-config-next '@next/eslint-plugin-next' sharp postcss --depth=1`：退出 0，没有 invalid；Next 实际引用 sharp 0.35.5 和去重后的 PostCSS 8.5.23。
- 实际读取并对比 manifest/lock 根依赖声明、上述包的 lock/node_modules 版本：一致。musl x64/arm64 的 sharp 0.35.5 与 libvips 1.3.4 可选依赖 lock 条目均存在。
- 与安装前 508 个 lock 条目的版本基线对比：45 个新增/变更版本条目，均属于 Next/ESLint、sharp 多平台二进制及其必要链，或 PostCSS 链；包括 `@swc/helpers` 0.5.23、nanoid 3.3.20、source-map-js 1.2.2、sharp 要求的 semver 7.8.5。其他直接依赖声明/版本未变，没有批量升级 Tailwind 或其他工具链。
- Windows 新进程实际 `sharp.versions`：sharp 0.35.5 / vips 8.18.7 / rsvg 2.63.2 / heif 1.23.5。使用现有 PNG、JPEG、WebP、SVG 在内存中缩放转换，4/4 输出 WebP、宽 128，尺寸分别为 128×72、128×128、128×128、128×128，非空输出；没有写图或修改原素材。
- `git diff --check -- package.json package-lock.json`：退出 0，仅既有 LF→CRLF 提示；未批量改写换行。两文件 diff 为 256 行增加 / 201 行删除，主要来自多平台可选依赖元数据更新。

首次安装有 EPERM 清理警告：旧 `node_modules/@img/.sharp-win32-x64-iSyFYhej/lib/sharp-win32-x64.node` 临时目录无法删除。安装退出 0，后续新进程加载和转换成功；没有手动删除该目录或停止未知进程。此清理遗留不应被描述为安装完全无警告。

全量测试、Lint、Build 和浏览器回归由主任务统一执行，避免并行构建相互覆盖产物；此依赖子任务没有执行 Build，也不引用旧 `.next` 作为新版产物证明。

## 安装后的安全报告与保留风险

- `npm.cmd audit --json --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=15000`：实际退出码 1，14 个受影响包条目，critical 0 / high 10 / moderate 4。Next.js、sharp、PostCSS 已不在本次报告中；不把退出码 1 说成安全检查全绿。
- `npm.cmd audit --omit=dev --json --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=15000`：实际退出码 1，2 个 moderate 条目，baseline-browser-mapping 2.10.37、three-stdlib 下 fflate 0.6.10；不能说全部生产声明依赖告警已清零，也不能把生产依赖树等同于真实 standalone 请求输入路径。

剩余完整报告条目如下，间接影响会重复计入，未为消除总数扩大改动：

| 告警等级 | 受影响包与实际版本 | 当前处理边界 |
| --- | --- | --- |
| high | @next/eslint-plugin-next / eslint-config-next 16.3.8 | dev，来自 fast-glob / micromatch / braces 链；版本对齐不等于此开发链告警消失，不采用 npm 建议降级 14 |
| high | brace-expansion 1.1.15 / 5.0.6；braces 3.0.3；fast-glob 3.3.1 / 3.3.3；micromatch 4.0.8；chokidar 3.6.0 | glob、构建和监测输入，避免不可信模式；另行同主版本兼容性修补，不扩大本轮 |
| high | browserslist 4.28.2；js-yaml 4.2.0；tailwindcss 3.4.17 | 构建/开发输入链；Tailwind 保持 3.4.17，不顺手迁移 4 |
| moderate | baseline-browser-mapping 2.10.37 | 生产依赖树仍有记录，涉及无效映射输入导致进程终止；新 standalone 实际包含情况待主任务构建检查 |
| moderate | fflate 0.6.10（three-stdlib 下；顶层 0.8.3 不在此条告警范围） | 不可信 ZIP64 输入风险；未证明本站存在该输入路径，不能据此宣称风险为零 |
| moderate | postcss-nested 6.2.0；postcss-selector-parser 6.1.4 | CSS 构建链，避免不可信输入；此处与已修补的 PostCSS 包本身分开统计 |

剩余依赖风险、Alpine 容器兼容性和旧常驻预览进程均须保留在发布前检查；本轮没有修改线上环境，不能宣布线上已消除风险。

## 影响与验证边界

- `next/image`：本站 Cards、HomeHero、GlobalToolsCarousel、ModelLogo、视频页使用该组件；需要核对本地 SVG/PNG 等真实图片优化响应、格式与尺寸。未配置远程图片白名单，不能把配置输出格式等同于所有输入安全。
- SSR、静态路由、SEO：不改源码契约，但框架升级影响渲染/缓存/产物，需重新 Build 并复核静态详情、重定向、canonical、JSON-LD、robots 和 sitemap；不能以安全版本检查替代页面回归。
- Windows 预览：[官方 Windows RCE 公告](https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36)针对 Windows 文件系统且未启用 Cache Components，16.3.3 起修复。本轮升级下限更高；预览仍只应绑定本机地址，旧进程或旧 `.next` 产物不因 lockfile 更新自动变成新版。
- Linux standalone：需重新构建后读取实际 Next/sharp 包版本；Windows 实测不等于 Alpine musl 容器运行认证，未部署的修复不能描述为线上已修复。
- sharp 0.35 是 0.x minor 的兼容性变更，不把它描述为完全无风险的 patch：[官方 0.35.0 说明](https://sharp.pixelplumbing.com/changelog/v0.35.0/)包含 Node 最低版本提高、原生安装脚本/部分旧 API 移除、输入通道限制和 AVIF 编码调优改变。源码搜索未发现本站直接调用被移除的 sharp API，当前本机 Node 满足新下限；这不替代实际图片回归。
- [官方预编译支持说明](https://sharp.pixelplumbing.com/install/#prebuilt-binaries)包括 Windows x64 与 Linux musl x64/arm64；musl 下限 1.2.5、Linux x64 需 SSE4.2，并提醒跨平台 npm lockfile 的可选依赖遗漏风险。本轮需检查 lockfile 的 musl 条目，但目标容器实际运行仍属未验证项。
- 剩余构建/开发依赖告警及不可信 ZIP 输入等风险按安装后实际 audit 保留记录，不隐藏或弱化测试。
