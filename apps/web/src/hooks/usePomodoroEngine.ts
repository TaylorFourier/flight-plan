import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { useLogPomodoro } from "../api/hooks";
import { toast } from "../store/toast";
import { modeMinutes, timeLeft, totalMs, useTimer } from "../store/timer";

let audio: AudioContext | null = null;

/** `finish(early)` from the engine, for the timer's "land early" button. */
export const PomodoroFinish = createContext<(early: boolean) => Promise<void>>(async () => {});
export const usePomodoroFinish = () => useContext(PomodoroFinish);

/** Create the audio context on a click, so the end-of-session chime is allowed to play later. */
export function primeAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch { /* sound is optional */ }
}

function chime() {
  if (!audio) return;
  const t0 = audio.currentTime;
  [660, 880, 1320].forEach((freq, i) => {
    const osc = audio!.createOscillator();
    const gain = audio!.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0 + i * 0.18);
    gain.gain.linearRampToValueAtTime(0.18, t0 + i * 0.18 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.18 + 0.5);
    osc.connect(gain).connect(audio!.destination);
    osc.start(t0 + i * 0.18);
    osc.stop(t0 + i * 0.18 + 0.55);
  });
}

/**
 * Runs once at the app root: finishes sessions on time on any page (and on return, if the
 * end passed while the page was closed), and exposes "land early".
 */
export function usePomodoroEngine() {
  const logPomodoro = useLogPomodoro();
  const finishing = useRef(false);

  const finish = useCallback(
    async (early: boolean) => {
      if (finishing.current) return;
      finishing.current = true;
      const s = useTimer.getState();
      const elapsed = totalMs(s) - timeLeft(s);
      const startedAt = s.startedAt ?? new Date(Date.now() - elapsed).toISOString();
      try {
        if (s.mode === "focus") {
          const minutes = early ? Math.floor(elapsed / 60_000) : modeMinutes("focus", s.focusLen);
          const res = await logPomodoro.mutateAsync({ mode: "focus", minutes, completed: !early, startedAt });
          if (early) {
            toast(minutes >= 1 ? `提前降落，已记录 ${minutes} 分钟` : "不到 1 分钟，这次没有记录");
            s.setMode("focus");
          } else {
            chime();
            toast(`专注完成，已记录 ${minutes} 分钟手飞时间。休息一下`);
            window.desktop?.notify("专注完成", `已记录 ${minutes} 分钟手飞时间，休息一下。`);
            s.setMode(res.pomodorosToday % 4 === 0 ? "long" : "short");
          }
        } else {
          if (!early) {
            chime();
            toast("休息结束，准备下一次起飞");
            window.desktop?.notify("休息结束", "准备下一次起飞。");
          }
          s.setMode("focus");
        }
      } catch {
        // The server could not be reached: keep the session so it can be retried.
        useTimer.setState({ running: false, remaining: 0 });
      } finally {
        finishing.current = false;
      }
    },
    [logPomodoro],
  );

  useEffect(() => {
    const id = setInterval(() => {
      const s = useTimer.getState();
      if (s.running && timeLeft(s) <= 0) void finish(false);
    }, 500);
    return () => clearInterval(id);
  }, [finish]);

  return finish;
}
