import { motion } from "framer-motion";
import type { Phase, Week } from "@fp/shared";
import { countDone, useProgress } from "../lib/plan";
import { cn, PLANE_PATH, tokenColor } from "../lib/ui";

type Props = { weeks: Week[]; phases: Phase[]; currentWeek: number; onPickWeek: (w: number) => void; onPickPhase: (p: Phase) => void };

/** All 40 weeks at a glance: outline = not started, tint = in progress, solid = done. */
export function WaypointBar({ weeks, phases, currentWeek, onPickWeek, onPickPhase }: Props) {
  const { done } = useProgress();
  const phaseOf = (w: number) => phases.find((p) => w >= p.weeks[0] && w <= p.weeks[1])!;

  return (
    <div className="card p-5 sm:p-6">
      <div className="relative grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px] pt-7 sm:gap-[3px]">
        <motion.svg
          viewBox="-34 -34 68 68"
          className="absolute top-0 -ml-2.5 h-5 w-5 text-route"
          initial={false}
          animate={{ left: `${((currentWeek - 0.5) / 40) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
          aria-hidden
        >
          <path fill="currentColor" d={PLANE_PATH} transform="rotate(90)" />
        </motion.svg>
        {weeks.map((w) => {
          const ids = w.tasks.map((t) => t.id);
          const k = countDone(ids, done);
          const color = tokenColor(phaseOf(w.week).color);
          return (
            <motion.button
              key={w.week}
              type="button"
              title={`第 ${w.week} 周：${w.title}（${k}/${ids.length}）`}
              aria-label={`第 ${w.week} 周 ${w.title}`}
              onClick={() => onPickWeek(w.week)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.9 }}
              className={cn("h-5 rounded-[3px] border sm:h-7 sm:rounded", w.week === currentWeek && "ring-2 ring-route ring-offset-2 ring-offset-panel")}
              style={{
                borderColor: color,
                background: k === ids.length ? color : k > 0 ? tokenColor(phaseOf(w.week).color, 0.3) : "transparent",
                transition: "background-color .3s",
              }}
            />
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {phases.map((p) => (
          <button key={p.id} type="button" onClick={() => onPickPhase(p)} className="min-w-0 border-t-[3px] pt-1.5 text-left" style={{ borderColor: tokenColor(p.color) }}>
            <b className="block truncate text-sm">{p.name}</b>
            <span className="text-xs text-muted">第 {p.weeks[0]}–{p.weeks[1]} 周</span>
          </button>
        ))}
      </div>
    </div>
  );
}
