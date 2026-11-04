import { AnimatePresence, motion } from "framer-motion";
import type { StampView } from "@fp/shared";
import { cn, tokenColor } from "../lib/ui";

/** Passport stamps. A newly earned stamp drops in like it was just inked. */
export function StampGrid({ stamps }: { stamps: StampView[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-7">
      {stamps.map((s, i) => (
        <StampCard key={s.id} stamp={s} tilt={((i * 37) % 23) - 11} />
      ))}
    </div>
  );
}

function StampCard({ stamp: s, tilt }: { stamp: StampView; tilt: number }) {
  const color = tokenColor(s.color);
  const shape = s.shape === "round" ? "h-[126px] w-[126px] rounded-full" : "h-[112px] w-[120px] rounded-[14px]";
  const hidden = s.secret && !s.earned;
  return (
    <div className="flex flex-col items-center gap-2.5 text-center">
      <div className="relative grid h-[130px] place-items-center">
        <AnimatePresence mode="wait" initial={false}>
          {s.earned ? (
            <motion.div
              key="earned"
              initial={{ scale: 1.8, rotate: tilt - 20, opacity: 0 }}
              animate={{ scale: 1, rotate: tilt, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 13 }}
              whileHover={{ rotate: 0, scale: 1.05 }}
              className={cn("relative grid place-items-center border-[3px] border-double p-3", shape)}
              style={{ color, borderColor: color }}
            >
              <span className={cn("pointer-events-none absolute inset-[5px] border border-current opacity-50", s.shape === "round" ? "rounded-full" : "rounded-[9px]")} />
              <div>
                <div className="font-art text-[21px] leading-tight">{s.name}</div>
                <div className="mt-1 font-code text-xs font-semibold tracking-wider">{s.earnedAt?.replace(/-/g, ".")}</div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="locked" exit={{ opacity: 0, scale: 0.9 }} className={cn("grid place-items-center border-2 border-dashed p-3 opacity-60", shape)} style={{ borderColor: color, color: "rgb(var(--c-muted))" }}>
              <div>
                <div className="font-art text-[21px] leading-tight">{hidden ? "？？？" : s.name}</div>
                <div className="mt-1 font-code text-xs font-semibold tracking-wider">{s.code}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="max-w-[14em] text-[13px] text-muted">{s.earned ? s.desc : s.hint ?? s.desc}</p>
    </div>
  );
}
