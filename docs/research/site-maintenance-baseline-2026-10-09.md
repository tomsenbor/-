# 全站维护执行基线

核查日期：2026-10-09。项目：`D:\C盘迁移文件\Documents\AI效率工具库\ai-tool-guide`。
本报告只记录检查结果，不代表本地修改已上线。

## 工作区

- 当前提交：`d068aba feat: refresh model catalog and improve SEO discovery`。
- 执行前已有16个tracked文件修改，315行新增/119行删除；全部保留。
- 既有修改包括模型数据/来源/报告、方法论日期、favicon重定向、sitemap真实日期规则及对应测试。
- 未跟踪：维护计划、`tests/crawl-metadata.test.mjs`、tmp下9个PNG；不删除、不暂存。
- Git status/stat/name-status/others均实际执行；`git diff --check`通过，LF/CRLF提示不作批量格式化理由。

## 本地数据与检查

| 项目 | 结果 |
| --- | --- |
| 工具 / 教程 | 100 / 51 |
| 当前模型 / 厂商 / 家族 | 36 / 10 / 20 |
| 当前API统计 / 价格完整模型 | 31 / 22 |
| 模型详情 / 模型sitemap / 全站sitemap | 36 / 37 / 246 |
| 官方来源记录 | 86 |
| 当前统计的已核实 / 未公开 / 待复核字段 | 513 / 517 / 6 |
| 过期模型 / 检查事实字段 | 28 / 1069 |
| npm.cmd test | exit0，169/169，通过 |
| npm.cmd run lint | exit0，0 error；ToolExplorer.jsx:48既有img warning 1条 |

数量通过实际导入完整tool-content、guide-content、model-data、sitemap和freshness模块得到。
Node直接导入sitemap.js有既有MODULE_TYPELESS_PACKAGE_JSON诊断；不据此修改package.json。
本阶段尚未运行新的Build，不能引用旧Build结果证明更新后产物。

## 生产只读HTTP检查

| 路径 | HTTP / 跳转 | 解压后正文bytes | 标题 / canonical或用途 |
| --- | --- | ---: | --- |
| / | 200 | 174747 | 全球AI工具攻略库 - ChatGPT、Claude、Gemini、DeepSeek、Midjourney 与 Runway 教程；canonical=https://aixiaolvtools.com |
| /ai-tools | 200 | 280752 | 全球 AI 工具库 \| AI效率工具库；canonical=https://aixiaolvtools.com/ai-tools |
| /ai-models | 200 | 426466 | 全球 AI 模型库 \| AI效率工具库；canonical=https://aixiaolvtools.com/ai-models |
| /robots.txt | 200 | 103 | text/plain |
| /sitemap.xml | 200 | 34730 | application/xml；243个loc |
| /icon.svg | 200 | 273 | image/svg+xml |
| /favicon.ico | follow后200，跳转/icon.svg | 273 | 已正常解析到现有SVG |

上表是Node fetch实际读取结果，bytes不是gzip传输大小。
以上响应均返回HSTS(max-age=31536000)、CSP、nosniff、strict-origin-when-cross-origin和Permissions-Policy。
因此不能继续把“缺少这些安全头”作为当前事实；CSP是否造成运行时阻拦留待浏览器验收。
生产sitemap243与本地246不同，模型资料亦有待本地更新；未检查服务器commit，不能确认生产精确版本。

## 临时图片（保留，发布时排除）

- tmp/ai-models-desktop-1440-final.png
- tmp/ai-models-logo-1440.png
- tmp/ai-models-logo-390.png
- tmp/ai-models-mobile-390-final.png
- tmp/ai-models-release-1440.png
- tmp/ai-models-release-390.png
- tmp/ai-tools-brand-reference.png
- tmp/ai-tools-hero-reference.png

Git实际列出的PNG为8个；计划中的“9个”属于之前计数误差，本次以完整清单为准。

## 后续动作

先纠正旧审计器只覆盖25工具/24教程的口径，再按官方正文修正模型目录和字段。
元数据、安全头、favicon已存在的正确实现不重复改写。生产检查不包含平台提交、服务重启或部署。
