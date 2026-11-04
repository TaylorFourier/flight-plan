/** Colour tokens defined in the web app's CSS variables. */
export type ColorToken = "amber" | "chart" | "route" | "ok" | "muted" | "job";

export type Tag =
  | "复健" | "工程" | "数学" | "缓冲"
  | "算法" | "机器学习" | "大模型"
  | "Kaggle" | "项目" | "毕设" | "求职";

/** Coarser categories used by the filter chips. */
export type Group = "基础" | "算法" | "机器学习" | "大模型" | "项目" | "求职";

export type Task = {
  /** Stable id: `w{week}-{index}`. Kept identical to the old single-file version so progress can be imported. */
  id: string;
  tag: Tag;
  group: Group;
  text: string;
  link?: string;
};

export type Week = {
  week: number;
  title: string;
  light?: boolean;
  tasks: Task[];
};

export type PhaseId = "p0" | "p1" | "p2" | "p3";

export type Phase = {
  id: PhaseId;
  code: string;
  name: string;
  weeks: [number, number];
  color: ColorToken;
  desc: string;
  split: string;
};

export type Resource = { name: string; host: string; url: string };

export type Plan = {
  start: string;
  totalWeeks: number;
  phases: Phase[];
  weeks: Week[];
  resources: Resource[];
};

export type PaceKind = "waiting" | "ahead" | "on" | "behind" | "arrived";

export type Stats = {
  today: string;
  total: number;
  done: number;
  pct: number;
  /** Week reached by completed tasks (0–40). */
  actualWeek: number;
  /** Week you should have finished by date (0–40). */
  plannedWeek: number;
  /** Calendar week number; < 1 before departure. */
  nowWeek: number;
  pace: { kind: PaceKind; weeks: number };
  weeksLeft: number;
  daysToDeparture: number;
  totalMinutes: number;
  todayMinutes: number;
  last7Minutes: number;
  streak: number;
  recordDays: number;
  pomodorosToday: number;
};

export type AppState = {
  done: string[];
  logs: Record<string, number>;
};

export type StampShape = "round" | "square";

export type StampDef = {
  id: string;
  name: string;
  code: string;
  desc: string;
  hint?: string;
  color: ColorToken;
  shape: StampShape;
  secret?: boolean;
};

export type StampView = StampDef & { earned: boolean; earnedAt: string | null };

export type PomodoroMode = "focus" | "short" | "long";

export type Preflight = { date: string; items: [boolean, boolean, boolean] };

/** Mutations return the stamps they unlocked so the UI can celebrate. */
export type MutationResult<T> = T & { newStamps: StampDef[] };
