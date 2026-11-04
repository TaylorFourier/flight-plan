import { ALL_TASK_IDS, START, TOTAL_WEEKS, addDays, daysBetween, weekOf } from "@fp/shared";
import type { PaceKind, Stats } from "@fp/shared";

export type Logs = Record<string, number>;

/** Consecutive days with logged minutes, ending today (or yesterday if today has nothing yet). */
export function streak(logs: Logs, today: string): number {
  let day = logs[today] ? today : addDays(today, -1);
  let n = 0;
  while (logs[day] > 0) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function pace(actualWeek: number, plannedWeek: number, nowWeek: number, allDone: boolean): { kind: PaceKind; weeks: number } {
  if (allDone) return { kind: "arrived", weeks: 0 };
  if (nowWeek < 1) return { kind: "waiting", weeks: 0 };
  const diff = actualWeek - plannedWeek;
  if (diff > 0) return { kind: "ahead", weeks: diff };
  if (diff < 0) return { kind: "behind", weeks: -diff };
  return { kind: "on", weeks: 0 };
}

export function computeStats(done: Set<string>, logs: Logs, today: string, pomodorosToday: number): Stats {
  const total = ALL_TASK_IDS.length;
  const doneCount = ALL_TASK_IDS.filter((id) => done.has(id)).length;
  const frac = doneCount / total;
  const nowWeek = weekOf(today);
  const actualWeek = Math.round(frac * TOTAL_WEEKS);
  const plannedWeek = Math.min(Math.max(nowWeek - 1, 0), TOTAL_WEEKS);
  const minutes = Object.values(logs);
  let last7 = 0;
  for (let i = 0; i < 7; i++) last7 += logs[addDays(today, -i)] ?? 0;

  return {
    today,
    total,
    done: doneCount,
    pct: Math.round(frac * 100),
    actualWeek,
    plannedWeek,
    nowWeek,
    pace: pace(actualWeek, plannedWeek, nowWeek, doneCount === total),
    weeksLeft: Math.max(0, TOTAL_WEEKS - plannedWeek),
    daysToDeparture: Math.max(0, daysBetween(today, START)),
    totalMinutes: minutes.reduce((a, b) => a + b, 0),
    todayMinutes: logs[today] ?? 0,
    last7Minutes: last7,
    streak: streak(logs, today),
    recordDays: minutes.filter((m) => m > 0).length,
    pomodorosToday,
  };
}
