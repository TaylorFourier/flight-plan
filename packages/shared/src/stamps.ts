import type { StampDef } from "./types";

/** Passport stamps. The rules that unlock them live on the server (apps/server/src/domain/stamps.ts). */
export const STAMP_DEFS: StampDef[] = [
  { id: "first", name: "首飞", code: "FIRST FLIGHT", desc: "完成第一项任务", color: "chart", shape: "round" },
  { id: "p0", name: "找回手感", code: "LEG P0", desc: "完成阶段 0 全部任务", color: "amber", shape: "square" },
  { id: "perfect", name: "完美一周", code: "FULL WEEK", desc: "把任意一周的任务全部完成", color: "ok", shape: "round" },
  { id: "pomo", name: "第一个番茄", code: "POMODORO", desc: "完整专注一个番茄钟", color: "job", shape: "square" },
  { id: "hand10", name: "手飞十小时", code: "10 HRS", desc: "不用 AI 写代码累计 10 小时", color: "chart", shape: "square" },
  { id: "streak7", name: "连飞七天", code: "7-DAY STREAK", desc: "连续 7 天记录手飞时间", color: "route", shape: "round" },
  { id: "kaggle", name: "首次提交", code: "KAGGLE", desc: "提交第一版 Kaggle baseline", color: "amber", shape: "round" },
  { id: "p1", name: "基础冲刺", code: "LEG P1", desc: "完成阶段 1 全部任务", color: "chart", shape: "square" },
  { id: "hot100", name: "热题一百", code: "HOT 100", desc: "热题 100 全部完成", color: "job", shape: "round" },
  { id: "gpt", name: "手搓 GPT", code: "FROM SCRATCH", desc: "不看视频，从空白文件重写 GPT", color: "route", shape: "square" },
  { id: "neet", name: "NeetCode", code: "150 DONE", desc: "NeetCode 150 第一遍完成", color: "job", shape: "round" },
  { id: "p2", name: "大模型与毕设", code: "LEG P2", desc: "完成阶段 2 全部任务", color: "route", shape: "square" },
  { id: "demo", name: "Demo 上线", code: "HF SPACES", desc: "旗舰项目 Demo 部署上线", color: "ok", shape: "round" },
  { id: "hand100", name: "百小时机长", code: "100 HRS", desc: "不用 AI 写代码累计 100 小时", color: "chart", shape: "square" },
  { id: "p3", name: "抵达新加坡", code: "SIN ARRIVAL", desc: "完成全部 40 周", color: "ok", shape: "round" },
  { id: "stunt", name: "特技飞行", code: "AEROBATICS", desc: "隐藏印章", hint: "首页的小飞机好像能点……", color: "amber", shape: "square", secret: true },
];

/** Stamps the client may claim directly (easter eggs); every other stamp is earned by progress. */
export const CLAIMABLE_STAMPS = new Set(["stunt"]);
