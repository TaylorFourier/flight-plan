import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PomodoroMode } from "@fp/shared";

export const FOCUS_LENGTHS = [25, 45, 60] as const;
const BREAK_MIN: Record<Exclude<PomodoroMode, "focus">, number> = { short: 5, long: 15 };

/**
 * The running timer is kept as an end timestamp, so it stays correct when the tab sleeps or the page reloads.
 * It lives in this browser only; finished focus minutes are sent to the server.
 */
type TimerState = {
  mode: PomodoroMode;
  focusLen: number;
  running: boolean;
  endAt: number;
  remaining: number;
  startedAt: string | null;
  start: () => void;
  pause: () => void;
  setMode: (mode: PomodoroMode) => void;
  setFocusLen: (min: number) => void;
};

export const modeMinutes = (mode: PomodoroMode, focusLen: number) => (mode === "focus" ? focusLen : BREAK_MIN[mode]);

export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: "focus",
      focusLen: 25,
      running: false,
      endAt: 0,
      remaining: 25 * 60_000,
      startedAt: null,
      start: () => {
        const s = get();
        set({ running: true, endAt: Date.now() + s.remaining, startedAt: s.startedAt ?? new Date().toISOString() });
      },
      pause: () => set({ running: false, remaining: timeLeft(get()) }),
      setMode: (mode) => set({ mode, running: false, startedAt: null, remaining: modeMinutes(mode, get().focusLen) * 60_000 }),
      setFocusLen: (min) => set({ focusLen: min, mode: "focus", running: false, startedAt: null, remaining: min * 60_000 }),
    }),
    { name: "flight-plan-timer" },
  ),
);

export const timeLeft = (s: Pick<TimerState, "running" | "endAt" | "remaining">) =>
  s.running ? Math.max(0, s.endAt - Date.now()) : s.remaining;

export const totalMs = (s: Pick<TimerState, "mode" | "focusLen">) => modeMinutes(s.mode, s.focusLen) * 60_000;

export const formatClock = (ms: number) => {
  const sec = Math.ceil(ms / 1000);
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
};
