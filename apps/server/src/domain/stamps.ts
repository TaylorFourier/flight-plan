import { ALL_TASK_IDS, PHASES, WEEKS, phaseTaskIds, weekTaskIds } from "@fp/shared";
import { streak, type Logs } from "./stats";

export type StampFacts = {
  done: Set<string>;
  logs: Logs;
  today: string;
  /** Has at least one full focus pomodoro ever been completed? */
  hasPomodoro: boolean;
};

const all = (ids: string[], done: Set<string>) => ids.length > 0 && ids.every((id) => done.has(id));
const minutes = (logs: Logs) => Object.values(logs).reduce((a, b) => a + b, 0);
const phase = (i: number) => phaseTaskIds(PHASES[i]);

/** Unlock rules for every stamp earned by progress. Secret stamps are claimed, not computed. */
const RULES: Record<string, (f: StampFacts) => boolean> = {
  first: (f) => ALL_TASK_IDS.some((id) => f.done.has(id)),
  p0: (f) => all(phase(0), f.done),
  perfect: (f) => WEEKS.some((w) => all(weekTaskIds(w.week), f.done)),
  pomo: (f) => f.hasPomodoro,
  hand10: (f) => minutes(f.logs) >= 600,
  streak7: (f) => streak(f.logs, f.today) >= 7,
  kaggle: (f) => f.done.has("w11-1"),
  p1: (f) => all(phase(1), f.done),
  hot100: (f) => f.done.has("w15-2"),
  gpt: (f) => f.done.has("w20-0"),
  neet: (f) => f.done.has("w28-1"),
  p2: (f) => all(phase(2), f.done),
  demo: (f) => f.done.has("w33-0"),
  hand100: (f) => minutes(f.logs) >= 6000,
  p3: (f) => all(ALL_TASK_IDS, f.done),
};

export function earnedByProgress(facts: StampFacts): string[] {
  return Object.entries(RULES)
    .filter(([, rule]) => rule(facts))
    .map(([id]) => id);
}
