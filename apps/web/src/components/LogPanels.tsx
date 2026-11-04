import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { addDays, longDate, START, TOTAL_WEEKS, todayISO, type Stats } from "@fp/shared";
import { useDeleteLog, useSetLog } from "../api/hooks";
import { useProgress } from "../lib/plan";
import { cn } from "../lib/ui";

export function HoursCard({ stats }: { stats: Stats | undefined }) {
  const hours = (stats?.totalMinutes ?? 0) / 60;
  const items = [
    ["今天番茄", stats?.pomodorosToday ?? 0],
    ["今天分钟", stats?.todayMinutes ?? 0],
    ["连续天数", stats?.streak ?? 0],
    ["近 7 天分钟", stats?.last7Minutes ?? 0],
    ["记录天数", stats?.recordDays ?? 0],
  ] as const;
  return (
    <div className="card flex flex-col gap-2 p-6">
      <span className="text-sm text-muted">累计手飞时间</span>
      <span className="font-code text-[clamp(80px,11vw,124px)] font-bold leading-[.9] text-chart tabular-nums">
        {hours < 10 ? hours.toFixed(1) : Math.round(hours)}
        <small className="ml-1.5 text-[.3em] font-semibold text-muted">小时</small>
      </span>
      <div className="mt-3 flex flex-wrap gap-x-7 gap-y-3 text-[13px] text-muted">
        {items.map(([k, v]) => (
          <div key={k}>
            <b className="block font-code text-[26px] font-semibold leading-tight text-ink tabular-nums">{v}</b>
            {k}
          </div>
        ))}
      </div>
    </div>
  );
}

const QUICK = [30, 60, 120, 180];

/** Fix or back-fill a day's total. */
export function ManualLog() {
  const { logs } = useProgress();
  const save = useSetLog();
  const today = todayISO();
  const [date, setDate] = useState(today);
  const [minutes, setMinutes] = useState<number | null>(null);
  const value = minutes ?? logs[date] ?? 60;
  const [note, setNote] = useState("保存后，这一天的总分钟数会改成你填的数字。");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate(
      { date, minutes: value },
      { onSuccess: () => setNote(`已保存：${longDate(date)} 共 ${value} 分钟。`) },
    );
    setMinutes(null);
  };

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3.5 p-6">
      <div>
        <h3 className="text-lg font-bold">手动补记</h3>
        <p className="text-[13px] text-muted">忘了开计时器？在这里补记或修改某一天的总分钟数。</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <input type="date" value={date} max={today} onChange={(e) => (setDate(e.target.value), setMinutes(null))} required aria-label="日期" className="rounded-[10px] border border-rule bg-paper px-3 py-2 text-[15px]" />
        <div className="flex items-center rounded-[10px] border border-rule bg-paper" role="group" aria-label="分钟数">
          <button type="button" className="h-10 w-10 rounded-[10px] text-xl hover:bg-ink/5" aria-label="减少 15 分钟" onClick={() => setMinutes(Math.max(0, value - 15))}>−</button>
          <output className="min-w-[84px] text-center tabular-nums">{value} 分钟</output>
          <button type="button" className="h-10 w-10 rounded-[10px] text-xl hover:bg-ink/5" aria-label="增加 15 分钟" onClick={() => setMinutes(Math.min(900, value + 15))}>+</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((m) => (
          <button key={m} type="button" onClick={() => setMinutes(m)} className="rounded-full border border-rule px-3 py-0.5 text-[13px] hover:border-chart hover:text-chart">
            {m < 60 ? `${m} 分钟` : `${m / 60} 小时`}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn" disabled={save.isPending}>保存这一天</button>
        <span className="text-[13px] text-muted">{note}</span>
      </div>
    </form>
  );
}

const level = (m: number) => (m <= 0 ? 0 : m <= 30 ? 1 : m <= 60 ? 2 : m <= 120 ? 3 : 4);
const LEVEL_BG = ["rgb(var(--c-ink) / .07)", "rgb(var(--c-chart) / .3)", "rgb(var(--c-chart) / .55)", "rgb(var(--c-chart) / .8)", "rgb(var(--c-chart))"];

/** 40 weeks × 7 days of hand-flying, GitHub-contribution style. */
export function Heatmap() {
  const { logs } = useProgress();
  const today = todayISO();
  return (
    <div className="card p-5 sm:p-6">
      <div className="overflow-x-auto">
        <div className="grid min-w-[520px] gap-[3px]" style={{ gridTemplateColumns: `22px repeat(${TOTAL_WEEKS}, minmax(9px, 1fr))` }}>
          <span />
          {Array.from({ length: TOTAL_WEEKS }, (_, i) => (
            <span key={i} className="self-end font-code text-[11px] text-muted">{i === 0 || (i + 1) % 5 === 0 ? i + 1 : ""}</span>
          ))}
          {["一", "二", "三", "四", "五", "六", "日"].map((dn, r) => (
            <HeatRow key={dn} label={r % 2 === 0 ? dn : ""} row={r} logs={logs} today={today} />
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        少{LEVEL_BG.map((bg, i) => <i key={i} className="h-[11px] w-[11px] rounded-sm" style={{ background: bg }} />)}多（2 小时以上）
      </div>
    </div>
  );
}

function HeatRow({ label, row, logs, today }: { label: string; row: number; logs: Record<string, number>; today: string }) {
  return (
    <>
      <span className="flex items-center text-[10px] text-muted">{label}</span>
      {Array.from({ length: TOTAL_WEEKS }, (_, w) => {
        const day = addDays(START, w * 7 + row);
        const future = day > today;
        const m = logs[day] ?? 0;
        return (
          <i
            key={day}
            title={future ? day : `${day}：${m} 分钟`}
            className={cn("aspect-square rounded-sm", day === today && "ring-2 ring-route")}
            style={future ? { outline: "1px dashed rgb(var(--c-ink) / .12)", outlineOffset: -1 } : { background: LEVEL_BG[level(m)] }}
          />
        );
      })}
    </>
  );
}

/** The last ten logged days, like a pilot's logbook. */
export function Logbook() {
  const { logs } = useProgress();
  const remove = useDeleteLog();
  const rows = useMemo(() => {
    const days = Object.keys(logs).filter((d) => logs[d] > 0).sort();
    let run = 0;
    const cum = days.map((d) => ({ date: d, minutes: logs[d], total: (run += logs[d]) }));
    return cum.slice(-10).reverse();
  }, [logs]);

  return (
    <div className="card overflow-x-auto">
      <table className="w-full border-collapse tabular-nums">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="border-b border-rule px-6 pb-2 pt-3 font-medium">日期</th>
            <th className="border-b border-rule px-6 pb-2 pt-3 font-medium">时长</th>
            <th className="border-b border-rule px-6 pb-2 pt-3 font-medium">当时累计</th>
            <th className="border-b border-rule px-6 pb-2 pt-3" />
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="px-6 py-5 text-[15px] text-muted">还没有记录。开一个番茄钟，或者在上面补记今天亲手写代码的时间，这里会像飞行员的日志本一样一行行累积。</td>
            </tr>
          )}
          <AnimatePresence initial={false}>
            {rows.map((r) => (
              <motion.tr key={r.date} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-rule last:border-0">
                <td className="px-6 py-3">{longDate(r.date)}</td>
                <td className="px-6 py-3 font-code text-[17px] font-semibold">{r.minutes} 分钟</td>
                <td className="px-6 py-3 font-code text-[17px] font-semibold">{(r.total / 60).toFixed(1)} h</td>
                <td className="px-6 py-3 text-right">
                  <button type="button" className="text-[13px] text-muted hover:text-job" onClick={() => remove.mutate(r.date)}>删除</button>
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
