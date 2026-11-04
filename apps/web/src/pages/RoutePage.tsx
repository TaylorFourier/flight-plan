import { useRef, useState } from "react";
import { GROUPS, shortDate, weekEnd, weekStart, type Group, type Phase } from "@fp/shared";
import { useStats } from "../api/hooks";
import { WaypointBar } from "../components/WaypointBar";
import { WeekStrip } from "../components/WeekStrip";
import { usePlan, useProgress } from "../lib/plan";
import { cn, GROUP_COLOR, tokenColor } from "../lib/ui";

type Filter = Group | "全部";

export function RoutePage() {
  const plan = usePlan();
  const { data: stats } = useStats();
  const { done } = useProgress();
  const current = Math.min(Math.max(stats?.nowWeek ?? 1, 1), 40);
  const [open, setOpen] = useState<Set<number>>(() => new Set([current]));
  const [group, setGroup] = useState<Filter>("全部");
  const [onlyTodo, setOnlyTodo] = useState(false);
  const stripRefs = useRef(new Map<number, HTMLDivElement>());
  const phaseRefs = useRef(new Map<string, HTMLElement>());

  const filtering = group !== "全部" || onlyTodo;
  const visible = (w: (typeof plan.weeks)[number]) =>
    w.tasks.filter((t) => (group === "全部" || t.group === group) && (!onlyTodo || !done.has(t.id)));

  const toggle = (w: number) => setOpen((s) => { const n = new Set(s); n.has(w) ? n.delete(w) : n.add(w); return n; });

  const pickWeek = (w: number) => {
    setGroup("全部");
    setOnlyTodo(false);
    setOpen((s) => new Set(s).add(w));
    requestAnimationFrame(() => stripRefs.current.get(w)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const pickPhase = (p: Phase) => phaseRefs.current.get(p.id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  let anyVisible = false;

  return (
    <div className="wrap pb-6 pt-10 sm:pt-14">
      <h1 className="page-title">四十个航点。</h1>
      <p className="lede">每一格是一周。填满的格子代表那周全部完成，小飞机标出本周位置。点任意一格，直接打开那一周。</p>

      <div className="mt-8">
        <WaypointBar weeks={plan.weeks} phases={plan.phases} currentWeek={current} onPickWeek={pickWeek} onPickPhase={pickPhase} />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex flex-wrap gap-1.5" aria-label="按类别筛选">
          {(["全部", ...GROUPS] as Filter[]).map((g) => (
            <button key={g} type="button" className="chip" aria-pressed={group === g} onClick={() => setGroup(g)}>
              {g !== "全部" && <i className="h-[7px] w-[7px] rounded-sm" style={{ background: tokenColor(GROUP_COLOR[g]) }} />}
              {g}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
          <input type="checkbox" className="switch" checked={onlyTodo} onChange={(e) => setOnlyTodo(e.target.checked)} />
          只看未完成
        </label>
      </div>

      {plan.phases.map((p) => {
        const weeks = plan.weeks.filter((w) => w.week >= p.weeks[0] && w.week <= p.weeks[1]).map((w) => ({ w, tasks: visible(w) })).filter((x) => x.tasks.length > 0);
        if (!weeks.length) return null;
        anyVisible = true;
        return (
          <section key={p.id} ref={(el) => { if (el) phaseRefs.current.set(p.id, el); }} className="scroll-mt-24">
            <div className="mb-3 mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-art text-[32px]" style={{ color: tokenColor(p.color) }}>{p.name}</h2>
              <span className="text-sm text-muted">第 {p.weeks[0]}–{p.weeks[1]} 周，{shortDate(weekStart(p.weeks[0]))} 至 {shortDate(weekEnd(p.weeks[1]))}</span>
              <p className="basis-full text-sm text-muted">{p.desc}{p.split}</p>
            </div>
            <div className="flex flex-col gap-2">
              {weeks.map(({ w, tasks }) => (
                <WeekStrip
                  key={w.week}
                  ref={(el) => { if (el) stripRefs.current.set(w.week, el); }}
                  week={w}
                  phase={p}
                  visibleTasks={tasks}
                  isNow={w.week === stats?.nowWeek}
                  open={filtering || open.has(w.week)}
                  onToggle={() => toggle(w.week)}
                />
              ))}
            </div>
          </section>
        );
      })}
      {!anyVisible && <p className="py-12 text-center text-muted">这个类别下没有未完成的任务了。换一个类别，或者关掉“只看未完成”。</p>}

      <section className="mt-16">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-title">资料</h2>
          <p className="text-sm text-muted">计划里用到的全部课程、书和工具</p>
        </div>
        <div className="card grid gap-x-8 px-6 py-1 sm:grid-cols-2">
          {plan.resources.map((r, i) => (
            <a key={r.url + i} href={r.url} target="_blank" rel="noreferrer" className={cn("group flex min-w-0 justify-between gap-3 border-b border-rule py-3", "hover:text-route")}>
              <span className="truncate">{r.name}</span>
              <span className="whitespace-nowrap text-[13px] text-muted">{r.host}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
