import { forwardRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { shortDate, weekEnd, weekStart, type Phase, type Task, type Week } from "@fp/shared";
import { countDone, useProgress } from "../lib/plan";
import { cn, pad2, tokenColor } from "../lib/ui";
import { TaskRow } from "./TaskRow";

type Props = { week: Week; phase: Phase; visibleTasks: Task[]; open: boolean; isNow: boolean; onToggle: () => void };

/** One week as a flight progress strip; the task list slides open. */
export const WeekStrip = forwardRef<HTMLDivElement, Props>(function WeekStrip({ week, phase, visibleTasks, open, isNow, onToggle }, ref) {
  const { done } = useProgress();
  const ids = week.tasks.map((t) => t.id);
  const k = countDone(ids, done);
  const full = k === ids.length;
  const color = tokenColor(phase.color);

  return (
    <motion.div
      ref={ref}
      layout="position"
      className={cn("scroll-mt-24 overflow-hidden rounded-xl border bg-panel transition-colors", isNow ? "border-route" : "border-rule")}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="grid min-h-[62px] w-full grid-cols-[64px_minmax(0,1fr)_auto_16px] items-center gap-3.5 pr-4 text-left sm:grid-cols-[72px_minmax(0,1fr)_auto_16px]">
        <span
          className="grid h-full place-items-center font-code text-[26px] font-bold transition-colors"
          style={{ background: full ? color : tokenColor(phase.color, 0.14), color: full ? "#fff" : undefined }}
        >
          {pad2(week.week)}
        </span>
        <span className="flex min-w-0 flex-col py-2.5">
          <b className="font-semibold">
            {week.title}
            {isNow && <span className="ml-2 text-sm font-semibold text-route">本周</span>}
          </b>
          <small className="text-[13px] text-muted">
            {shortDate(weekStart(week.week))} 至 {shortDate(weekEnd(week.week))}
            {week.light && "，轻量周"}
          </small>
        </span>
        <span className="flex flex-col items-end gap-1.5">
          <b className="font-code text-[17px] leading-none tabular-nums">
            {k}/{ids.length}
          </b>
          <span className="hidden h-1 w-14 overflow-hidden rounded bg-rule sm:block">
            <motion.i className="block h-full" style={{ background: color }} initial={false} animate={{ width: `${(k / ids.length) * 100}%` }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
          </span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }} className="text-muted" aria-hidden>
          <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="border-t border-dashed border-rule px-4 pb-1.5 sm:pl-[88px] sm:pr-5">
              {visibleTasks.map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
