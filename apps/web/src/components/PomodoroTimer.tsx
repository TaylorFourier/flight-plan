import { motion } from "framer-motion";
import type { PomodoroMode } from "@fp/shared";
import { useNow } from "../hooks/useNow";
import { primeAudio, usePomodoroFinish } from "../hooks/usePomodoroEngine";
import { cn, PLANE_PATH } from "../lib/ui";
import { FOCUS_LENGTHS, formatClock, timeLeft, totalMs, useTimer } from "../store/timer";

const MODES: Array<{ id: PomodoroMode; label: string }> = [
  { id: "focus", label: "专注" },
  { id: "short", label: "短休息" },
  { id: "long", label: "长休息" },
];

const R = 104;

/** Pomodoro dial: the arc fills as time passes and a small plane flies round the rim. */
export function PomodoroTimer() {
  const t = useTimer();
  const finish = usePomodoroFinish();
  useNow(t.running, 250);

  const left = timeLeft(t);
  const total = totalMs(t);
  const frac = Math.min(1, Math.max(0, 1 - left / total));
  const idle = !t.running && left >= total - 500;
  const focus = t.mode === "focus";
  const color = focus ? "rgb(var(--c-route))" : "rgb(var(--c-ok))";
  const angle = frac * 360 - 90;
  const rad = (angle * Math.PI) / 180;

  const label = focus ? (t.running ? "手飞中，别开 AI" : idle ? "准备起飞" : "已暂停") : t.running ? "休息中" : idle ? "休息一下" : "已暂停";
  const main = t.running ? "暂停" : idle ? (focus ? "起飞" : "开始休息") : "继续";

  const onMain = () => {
    if (t.running) return t.pause();
    primeAudio();
    t.start();
  };

  return (
    <div className="card flex flex-col items-center gap-5 px-5 py-6">
      <div className="flex gap-0.5 rounded-full border border-rule bg-paper p-[3px]" role="group" aria-label="计时模式">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={t.mode === m.id}
            onClick={() => m.id !== t.mode && t.setMode(m.id)}
            className={cn("relative rounded-full px-4 py-1.5 text-sm transition-colors", t.mode === m.id ? "text-panel" : "text-muted hover:text-ink")}
          >
            {t.mode === m.id && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="relative aspect-square w-[min(260px,70vw)]">
        <svg viewBox="0 0 240 240" className="block h-full w-full overflow-visible" aria-hidden>
          <circle cx={120} cy={120} r={R} fill="none" stroke="rgb(var(--c-rule))" strokeWidth={5} strokeLinecap="round" strokeDasharray="1 9" />
          <circle
            cx={120}
            cy={120}
            r={R}
            fill="none"
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 - 100 * frac}
            transform="rotate(-90 120 120)"
            style={{ transition: "stroke-dashoffset .3s linear, stroke .3s" }}
          />
          <g transform={`translate(${120 + R * Math.cos(rad)} ${120 + R * Math.sin(rad)}) rotate(${angle + 90})`} style={{ color, transition: "color .3s" }}>
            <path fill="currentColor" d={PLANE_PATH} transform="scale(.44)" />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="font-code text-[clamp(54px,9vw,70px)] font-bold leading-none tracking-wide tabular-nums">{formatClock(left)}</span>
          <span className="text-sm text-muted">{label}</span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="专注时长">
        {FOCUS_LENGTHS.map((len) => (
          <button
            key={len}
            type="button"
            aria-pressed={t.focusLen === len}
            disabled={!focus || !idle}
            onClick={() => t.setFocusLen(len)}
            className={cn("rounded-full border px-3 py-0.5 text-[13px] transition-colors disabled:opacity-40", t.focusLen === len ? "border-ink font-semibold text-ink" : "border-rule text-muted")}
          >
            {len} 分钟
          </button>
        ))}
      </div>

      <div className="flex gap-2.5">
        <motion.button type="button" className="btn min-w-[112px]" onClick={onMain} whileTap={{ scale: 0.95 }}>
          {main}
        </motion.button>
        {!idle && (
          <button type="button" className="btn-line min-w-[112px]" onClick={() => void finish(true)}>
            {focus ? "提前降落" : "跳过休息"}
          </button>
        )}
      </div>
      <p className="max-w-[26em] text-center text-[13px] text-muted">专注结束会自动把时间记进今天的手飞日志。每 4 个番茄后，休息时间会变长。换到别的页面，计时也不会停。</p>
    </div>
  );
}
