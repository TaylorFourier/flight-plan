import { useMemo, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { shortDate, todayISO, weekEnd, weekStart, type Phase, type Week } from "@fp/shared";
import { countDone, useProgress } from "../lib/plan";
import { pad2, PLANE_PATH, prefersReducedMotion, tokenColor } from "../lib/ui";

/** This week as a boarding pass. The barcode inks in as tasks are done; a full week gets stamped. */
export function BoardingPass({ week, phase }: { week: Week; phase: Phase }) {
  const { done } = useProgress();
  const ids = week.tasks.map((t) => t.id);
  const k = countDone(ids, done);
  const full = k === ids.length;
  const seat = `${pad2(week.week)}${"ABCDEFG"[(new Date().getDay() + 6) % 7]}`;
  const color = tokenColor(phase.color);

  // A gentle 3D tilt that follows the pointer.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 20 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 20 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => (mx.set(0), my.set(0));

  const bars = useMemo(() => {
    let seed = week.week * 97 + 13;
    const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
    const out: Array<[number, number]> = [];
    for (let x = 0; x < 200; ) {
      const w = 1 + Math.floor(rnd() * 3);
      out.push([x, w]);
      x += w + 1 + Math.floor(rnd() * 2);
    }
    return out;
  }, [week.week]);

  return (
    <div style={{ perspective: 1200 }}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: rotX, rotateY: rotY }}
        className="grid overflow-visible rounded-[22px] border border-rule bg-panel shadow-lift md:grid-cols-[minmax(0,1fr)_240px]"
      >
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 rounded-t-[21px] px-6 py-3.5 text-white md:rounded-tr-none" style={{ background: color }}>
            <span className="font-art text-xl">AI 硕士备战航空</span>
            <span className="font-code text-sm font-semibold tracking-widest opacity-90">FLIGHT AI{pad2(week.week)}0</span>
          </div>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-5 px-6 pb-2 pt-6">
            <City code="NKG" name="南京" />
            <div className="relative h-0.5" style={{ background: "repeating-linear-gradient(90deg, rgb(var(--c-rule)) 0 6px, transparent 6px 12px)" }}>
              <motion.svg viewBox="-34 -34 68 68" className="absolute top-1/2 -ml-[13px] -mt-[13px] h-[26px] w-[26px]" style={{ color }} initial={false} animate={{ left: `${(k / ids.length) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                <path fill="currentColor" d={PLANE_PATH} />
              </motion.svg>
            </div>
            <City code="SIN" name="新加坡" right />
          </div>
          <dl className="grid grid-cols-3 gap-3 px-6 pb-6 pt-4 sm:grid-cols-5">
            <Field label="航段" value={phase.name} />
            <Field label="周次" value={`${pad2(week.week)} / 40`} code />
            <Field label="日期" value={`${shortDate(weekStart(week.week))}–${shortDate(weekEnd(week.week))}`} />
            <Field label="登机口" value={phase.code} code />
            <Field label="座位" value={seat} code />
          </dl>
        </div>

        <div className="stub flex flex-col gap-2.5 border-t-2 border-dashed border-rule px-5 py-5 md:border-l-2 md:border-t-0">
          <span className="text-xs text-muted">本周进度</span>
          <span className="font-code text-5xl font-bold leading-none tabular-nums">
            {k}/{ids.length}
          </span>
          <span className="text-xs text-muted">{week.title}</span>
          <svg viewBox="0 0 200 54" preserveAspectRatio="none" className="mt-1 block h-14 w-full" aria-hidden>
            {bars.map(([x, w], i) => (
              <rect key={i} x={x} y={0} width={w} height={54} fill={i / bars.length < k / ids.length ? "rgb(var(--c-ink))" : "rgb(var(--c-rule))"} style={{ transition: "fill .4s" }} />
            ))}
          </svg>
          <AnimatePresence>
            {full && (
              <motion.div
                key="stamp"
                initial={{ scale: 1.9, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: -14, opacity: 0.92 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="pointer-events-none absolute right-5 top-10 grid h-28 w-28 place-items-center rounded-full border-[3px] border-double border-ok text-center text-ok max-md:bottom-5 max-md:top-auto"
              >
                <div>
                  <div className="font-art text-2xl leading-tight">已登机</div>
                  <div className="font-code text-xs font-semibold tracking-wider">{shortDate(todayISO())}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function City({ code, name, right }: { code: string; name: string; right?: boolean }) {
  return (
    <div className={right ? "text-right" : undefined}>
      <div className="font-code text-[clamp(38px,6vw,56px)] font-bold leading-none tracking-wide">{code}</div>
      <div className="text-sm text-muted">{name}</div>
    </div>
  );
}

function Field({ label, value, code }: { label: string; value: string; code?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={code ? "font-code text-xl font-semibold tracking-wide" : "break-words font-semibold"}>{value}</dd>
    </div>
  );
}
