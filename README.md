# Faydra 的协作项目

这里收录 Faydra 与 ChatGPT 一起开发的四个应用，以及两套持续使用的学习和研究提示词。归档日期为 2027 年 1 月 1 日。

| 应用 | 可以做什么 | 从哪里开始 |
| --- | --- | --- |
| [此生由我](projects/life-simulator/) | 自定义世界和家庭，逐月推进人生，保存与回放分支 | 下载后用浏览器打开 [standalone.html](projects/life-simulator/standalone.html)，可离线使用 |
| [知界](projects/zhijie/) | 按天整理文章、三道检验题、推理过程与复习进度 | [学习和批改逻辑](projects/zhijie/app/study.ts) · [选题与案例库](projects/zhijie/app/lessons.ts) |
| [拾光簿](projects/campus-journal/) | 保存大学经历，识别证明材料，整理证书与时间轴 | [使用指南](projects/campus-journal/使用指南.md) · [本地开发](projects/campus-journal/README.md#开发与部署) |
| [Faydra’s AI Lab](projects/ai-lab/) | 用中英文展示项目、设计决策与迭代记录 | [中文项目资料](projects/ai-lab/lib/portfolio.ts) · [英文版](projects/ai-lab/lib/english.ts) |

## 两套提示词

- [每日认知边界拓展](workflows/daily-learning.md) 在生成新文章前核对最近一次提交，依据回答和理由调整难度。
- [数字经济行业周报](workflows/digital-economy-weekly.md) 每周精选中国与全球案例，解释技术、商业模式和经济逻辑。

时间和提示词仅供复用。克隆仓库不会触发定时任务，也不会同步 ChatGPT 会话。

## 本地运行

建议用 Node.js 24。每个应用有自己的依赖和启动命令，请分别进入对应目录操作。

**拾光簿** 无需安装第三方 npm 包。在项目目录运行 `npm test`、`npm run build`，再运行 `npm run dev`。第一次打开时创建本地测试账号，数据在本机保存。

**知界、AI Lab 和此生由我** 使用 Vinext。需要开发网站时，在各自的目录里运行 `npm run install:ci` 和 `npm run build`。知界和 AI Lab 首次启动时，还需按编号依次将 `drizzle/` 下的 SQL 文件应用到各自的本地 D1 数据库。下面的命令用于 Bash 或 zsh 的全新数据库。

```sh
for migration in drizzle/*.sql
do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration" || exit 1
done
```

准备好后运行 `npm run dev`。如同时开发多个站点，为后启动的应用指定其他端口，例如 `npm run dev -- --port 5174`。此生由我不需要 D1，修改游戏源文件后可以用 `node bundle.mjs --offline` 重建网页脚本和本机版。

## 归档范围

- 四个应用都保留了源码、资源与相应的第三方许可文件。此生由我还收录了[早期规则稿](projects/life-simulator/docs/rules-v0.8.html)和[第二版功能核查](projects/life-simulator/docs/review-v2.html)，两份文档记录当时的设计与实现。
- AI Lab 的[朋友圈研究](projects/ai-lab/public/research/)是五人合作的课程研究。Faydra 主导选题和汇报整合，团队采集证据，AI 辅助整理。仅保留作品集内的脱敏展示材料，详见[证据目录](projects/ai-lab/public/research/evidence-index.md)。
- 新环境从空白学习档案开始。归档不含个人答题明细、游戏存档、原始问卷、访谈原件、用户上传文件或线上数据库，也没有复制站点的 Git 历史。
- 原站点标识已替换为占位符，私人链接已移除。重新部署前使用自己的站点配置、身份验证和存储绑定。作品集的写入接口依赖私有站点的访问控制，开放访问前请单独配置编辑权限。
