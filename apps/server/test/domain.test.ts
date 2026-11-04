import { describe, expect, it } from "vitest";
import { ALL_TASK_IDS, weekTaskIds } from "@fp/shared";
import { computeStats, pace, streak } from "../src/domain/stats";
import { earnedByProgress } from "../src/domain/stamps";

describe("streak", () => {
  it("counts back from today", () => {
    expect(streak({ "2026-11-10": 30, "2026-11-11": 60, "2026-11-12": 15 }, "2026-11-12")).toBe(3);
  });
  it("still counts yesterday's run when today is empty", () => {
    expect(streak({ "2026-11-10": 30, "2026-11-11": 60 }, "2026-11-12")).toBe(2);
  });
  it("stops at a gap", () => {
    expect(streak({ "2026-11-08": 30, "2026-11-10": 30, "2026-11-11": 60 }, "2026-11-11")).toBe(2);
  });
});

describe("pace", () => {
  it("waits before departure", () => expect(pace(0, 0, 0, false).kind).toBe("waiting"));
  it("reports weeks behind", () => expect(pace(3, 5, 6, false)).toEqual({ kind: "behind", weeks: 2 }));
  it("reports weeks ahead", () => expect(pace(6, 5, 6, false)).toEqual({ kind: "ahead", weeks: 1 }));
  it("arrives when everything is done", () => expect(pace(40, 10, 11, true).kind).toBe("arrived"));
});

describe("computeStats", () => {
  it("counts progress and minutes", () => {
    const done = new Set(weekTaskIds(1));
    const s = computeStats(done, { "2026-11-09": 60, "2026-11-10": 30 }, "2026-11-10", 2);
    expect(s.done).toBe(5);
    expect(s.total).toBe(ALL_TASK_IDS.length);
    expect(s.nowWeek).toBe(1);
    expect(s.plannedWeek).toBe(0);
    expect(s.totalMinutes).toBe(90);
    expect(s.todayMinutes).toBe(30);
    expect(s.streak).toBe(2);
    expect(s.pomodorosToday).toBe(2);
  });
  it("shows days to departure before the start", () => {
    expect(computeStats(new Set(), {}, "2026-11-04", 0).daysToDeparture).toBe(5);
  });
});

describe("stamps", () => {
  const base = { logs: {}, today: "2026-11-20", hasPomodoro: false };
  it("unlocks the first flight and a perfect week", () => {
    const ids = earnedByProgress({ ...base, done: new Set(weekTaskIds(1)) });
    expect(ids).toContain("first");
    expect(ids).toContain("perfect");
    expect(ids).not.toContain("p0");
  });
  it("unlocks phase 0 after weeks 1 and 2", () => {
    const ids = earnedByProgress({ ...base, done: new Set([...weekTaskIds(1), ...weekTaskIds(2)]) });
    expect(ids).toContain("p0");
  });
  it("never computes secret stamps", () => {
    expect(earnedByProgress({ ...base, done: new Set(ALL_TASK_IDS), hasPomodoro: true })).not.toContain("stunt");
  });
});
