# 四十周，飞往新加坡

AI 硕士备战计划的追踪网站：40 周的任务清单、番茄钟手飞日志、里程碑护照印章。前后端分离，数据存在本机的 SQLite 里。

## 快速开始

需要 Node.js 20 或更新的版本。

```bash
cd flight-plan
npm run setup   # 安装依赖，并创建数据库
npm run dev     # 同时启动后端（3001）和前端（5173）
```

然后打开 http://localhost:5173 。

其他命令：

| 命令 | 作用 |
| --- | --- |
| `npm test` | 运行后端测试（统计、连续天数、印章规则、接口校验） |
| `npm run typecheck` | 前后端类型检查 |
| `npm run prod` | 构建前端，再由后端在 3001 端口同时提供页面和接口 |
| `npm run db:studio -w @fp/server` | 用 Prisma Studio 直接查看和修改数据库 |
| `docker compose up --build` | 用 Docker 运行，数据保存在名为 `flight-data` 的卷里 |

## Mac 桌面版

`apps/desktop` 用 Electron 把整个网站封装成一个 Mac 软件：后端跑在软件内部，不需要开终端。

```bash
npm run desktop:build   # 打包成 apps/desktop/release/mac-arm64/飞往新加坡.app
npm run desktop         # 不打包，直接以桌面模式运行（调试用）
```

打包好后，把 `飞往新加坡.app` 拖进“应用程序”文件夹就能用。

- 数据库在 `~/Library/Application Support/飞往新加坡/flight-plan.db`，备份就复制这个文件。
- 菜单栏显示完成度；番茄钟计时时显示倒计时，结束时发系统通知。
- 关掉窗口不会退出，番茄钟在后台继续走；⌘Q 才是退出。菜单栏菜单里可以设置“登录时自动打开”。
- 没有 Apple 开发者证书，`scripts/sign.mjs` 做的是本机临时签名，只适合自己用。
- 改了 `prisma/schema.prisma` 的现有字段时，桌面版只会补建缺少的表，不会改已有的表，需要另写迁移。
- 改图标：编辑 `apps/desktop/scripts/make-icon.cjs`，再运行 `npm run icon -w @fp/desktop`。

## 技术栈

| 部分 | 用到的东西 |
| --- | --- |
| 前端 `apps/web` | React 18、TypeScript、Vite、Tailwind CSS、React Router、TanStack Query、Framer Motion、Zustand、canvas-confetti |
| 后端 `apps/server` | Fastify 5、Prisma、SQLite、Zod、Vitest |
| 共享 `packages/shared` | 40 周计划数据、类型定义、日期工具、印章定义，前后端共用 |
| 桌面 `apps/desktop` | Electron、esbuild、electron-builder |
| 工程 | npm workspaces、Docker |

## 目录结构

```
flight-plan/
├── packages/shared/src/
│   ├── plan.ts        40 周任务、四个阶段、资料链接
│   ├── stamps.ts      护照印章的名称和样式
│   ├── dates.ts       计划起点和日期工具
│   └── types.ts       前后端共用的类型
├── apps/server/
│   ├── prisma/schema.prisma   数据表
│   ├── src/app.ts             所有接口和参数校验
│   ├── src/repo.ts            数据库读写
│   ├── src/domain/            纯函数：统计、连续天数、印章规则
│   └── test/                  测试
└── apps/web/src/
    ├── pages/         首页、航程、飞行日志、护照
    ├── components/    航线图、登机牌、番茄钟、热力图等
    ├── api/           接口请求和 TanStack Query 钩子
    ├── store/         番茄钟和提示的 Zustand 状态
    └── hooks/         番茄钟引擎（在任何页面都能按时结束）
```

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/plan` | 完整计划 |
| GET | `/api/state` | 已完成的任务和每天的手飞分钟数 |
| GET | `/api/stats` | 完成度、航况、连续天数等统计 |
| PUT | `/api/tasks/:taskId` | 勾选或取消一项任务，`{ done: boolean }` |
| PUT | `/api/logs/:date` | 设置某天的分钟数，0 表示删除 |
| DELETE | `/api/logs/:date` | 删除某天的记录 |
| POST | `/api/pomodoros` | 记录一次番茄钟，专注分钟会加进当天的日志 |
| GET | `/api/stamps` | 全部印章及获得日期 |
| POST | `/api/stamps/:id/claim` | 领取隐藏印章 |
| GET / PUT | `/api/preflight` | 当天的起飞前检查 |

会解锁印章的写操作都会返回 `newStamps`，前端据此放彩带和提示。

## 数据

- 数据库文件在 `apps/server/prisma/flight-plan.db`。备份就是复制这个文件。
- 番茄钟正在走的那一轮只存在浏览器里；结束后记下的分钟数存进数据库。
- 改计划内容：编辑 `packages/shared/src/plan.ts`。任务 id 是 `w周次-序号`，改动已有任务的顺序会让旧的勾选对不上。
