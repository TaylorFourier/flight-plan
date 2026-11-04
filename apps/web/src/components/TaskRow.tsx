import { useId } from "react";
import { motion } from "framer-motion";
import type { Task } from "@fp/shared";
import { useToggleTask } from "../api/hooks";
import { useProgress } from "../lib/plan";
import { cn, GROUP_COLOR, tokenColor } from "../lib/ui";

export function TaskRow({ task }: { task: Task }) {
  const { done } = useProgress();
  const toggle = useToggleTask();
  const checked = done.has(task.id);
  const labelId = useId();
  const flip = () => toggle.mutate({ id: task.id, done: !checked });

  return (
    <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-3.5 border-b border-rule py-3.5 last:border-0">
      <motion.button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={flip}
        whileTap={{ scale: 0.82 }}
        className={cn(
          "mt-0.5 grid h-[22px] w-[22px] place-items-center rounded-[7px] border-[1.6px] transition-colors duration-200",
          checked ? "border-route bg-route" : "border-muted hover:border-ink",
        )}
      >
        <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" aria-hidden>
          <motion.path
            d="M2.5 7.4l3 3 6-6.4"
            fill="none"
            stroke="rgb(var(--c-panel))"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        </svg>
      </motion.button>
      <div className="min-w-0">
        <p id={labelId} onClick={flip} className={cn("cursor-pointer break-words transition-colors", checked && "text-muted line-through decoration-muted/50")}>
          {task.text}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[13px] text-muted">
          <i className="h-[7px] w-[7px] rounded-sm" style={{ background: tokenColor(GROUP_COLOR[task.group]) }} />
          {task.tag}
          {task.link && (
            <a href={task.link} target="_blank" rel="noreferrer" className="text-chart hover:underline">
              打开资料
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
