import { STAMP_DEFS } from "@fp/shared";
import type { Preflight, StampDef, StampView } from "@fp/shared";
import { prisma } from "./db";
import { earnedByProgress } from "./domain/stamps";
import type { Logs } from "./domain/stats";

export async function doneSet(): Promise<Set<string>> {
  const rows = await prisma.taskCompletion.findMany({ select: { taskId: true } });
  return new Set(rows.map((r) => r.taskId));
}

export async function logs(): Promise<Logs> {
  const rows = await prisma.flightLog.findMany();
  return Object.fromEntries(rows.map((r) => [r.date, r.minutes]));
}

export async function setTask(taskId: string, done: boolean): Promise<void> {
  if (done) await prisma.taskCompletion.upsert({ where: { taskId }, create: { taskId }, update: {} });
  else await prisma.taskCompletion.deleteMany({ where: { taskId } });
}

/** Replace a day's minutes; 0 removes the day. */
export async function setLog(date: string, minutes: number): Promise<void> {
  if (minutes <= 0) await prisma.flightLog.deleteMany({ where: { date } });
  else await prisma.flightLog.upsert({ where: { date }, create: { date, minutes }, update: { minutes } });
}

export async function addLogMinutes(date: string, minutes: number): Promise<void> {
  await prisma.flightLog.upsert({ where: { date }, create: { date, minutes }, update: { minutes: { increment: minutes } } });
}

export async function recordPomodoro(p: { date: string; mode: string; minutes: number; completed: boolean; startedAt: Date }) {
  await prisma.pomodoro.create({ data: p });
}

export async function pomodorosOn(date: string): Promise<number> {
  return prisma.pomodoro.count({ where: { date, mode: "focus", completed: true } });
}

export async function getPreflight(date: string): Promise<Preflight> {
  const row = await prisma.preflight.findUnique({ where: { date } });
  const items = row ? (JSON.parse(row.items) as boolean[]) : [];
  return { date, items: [!!items[0], !!items[1], !!items[2]] };
}

export async function setPreflight(date: string, items: [boolean, boolean, boolean]): Promise<Preflight> {
  const json = JSON.stringify(items);
  await prisma.preflight.upsert({ where: { date }, create: { date, items: json }, update: { items: json } });
  return { date, items };
}

/** Stamp awarding reads then writes; running it one call at a time stops two quick ticks from inserting the same stamp. */
let stampQueue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = stampQueue.then(fn, fn);
  stampQueue = run.catch(() => undefined);
  return run;
}

/**
 * Record the first-earned date of every stamp whose rule now holds, and return the newly earned ones.
 * Stamps are never taken away once earned.
 */
export function syncStamps(today: string): Promise<StampDef[]> {
  return serial(() => syncStampsNow(today));
}

async function syncStampsNow(today: string): Promise<StampDef[]> {
  const [done, lg, existing, pomoCount] = await Promise.all([
    doneSet(),
    logs(),
    prisma.stamp.findMany(),
    prisma.pomodoro.count({ where: { mode: "focus", completed: true } }),
  ]);
  const have = new Set(existing.map((s) => s.id));
  const fresh = earnedByProgress({ done, logs: lg, today, hasPomodoro: pomoCount > 0 }).filter((id) => !have.has(id));
  if (fresh.length) await prisma.stamp.createMany({ data: fresh.map((id) => ({ id, earnedAt: today })) });
  return STAMP_DEFS.filter((d) => fresh.includes(d.id));
}

export function claimStamp(id: string, today: string): Promise<StampDef[]> {
  return serial(async () => {
    const existing = await prisma.stamp.findUnique({ where: { id } });
    if (existing) return [];
    await prisma.stamp.create({ data: { id, earnedAt: today } });
    return STAMP_DEFS.filter((d) => d.id === id);
  });
}

export async function stampViews(): Promise<StampView[]> {
  const rows = await prisma.stamp.findMany();
  const at = new Map(rows.map((r) => [r.id, r.earnedAt]));
  return STAMP_DEFS.map((d) => ({ ...d, earned: at.has(d.id), earnedAt: at.get(d.id) ?? null }));
}
