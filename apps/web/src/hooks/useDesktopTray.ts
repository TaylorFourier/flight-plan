import { useEffect } from "react";
import { useStats } from "../api/hooks";
import { formatClock, timeLeft, useTimer } from "../store/timer";

/** In the Mac app, mirror the pomodoro countdown (or overall progress) in the menu bar. */
export function useDesktopTray() {
  const { data: stats } = useStats();
  const pct = stats?.pct;

  useEffect(() => {
    const desktop = window.desktop;
    if (!desktop) return;
    const update = () => {
      const t = useTimer.getState();
      if (t.running) desktop.setTrayTitle(`${t.mode === "focus" ? "✈︎" : "☕︎"} ${formatClock(timeLeft(t))}`);
      else desktop.setTrayTitle(pct == null ? "✈︎" : `✈︎ ${pct}%`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [pct]);
}
