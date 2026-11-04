import { useMemo } from "react";
import { Link } from "react-router-dom";
import { daysBetween, START, todayISO } from "@fp/shared";
import { useClaimStamp, useStats } from "../api/hooks";
import { BoardingPass } from "../components/BoardingPass";
import { Preflight } from "../components/Preflight";
import { Readouts } from "../components/Readouts";
import { RouteMap } from "../components/RouteMap";
import { TaskRow } from "../components/TaskRow";
import { usePlan, useProgress } from "../lib/plan";

function greeting(nowWeek: number) {
  const h = new Date().getHours();
  const hi = h < 5 ? "夜深了" : h < 11 ? "早上好" : h < 13 ? "中午好" : h < 18 ? "下午好" : "晚上好";
  const today = todayISO();
  if (nowWeek < 1) return `${hi}，机长。距离起飞还有 ${daysBetween(today, START)} 天。`;
  if (nowWeek > 40) return `${hi}，机长。欢迎抵达新加坡。`;
  return `${hi}，机长。今天是航程的第 ${daysBetween(START, today) + 1} 天。`;
}

export function HomePage() {
  const plan = usePlan();
  const { data: stats } = useStats();
  const { done } = useProgress();
  const claim = useClaimStamp();

  const nowWeek = stats?.nowWeek ?? 0;
  const week = plan.weeks[Math.min(Math.max(nowWeek, 1), 40) - 1];
  const phase = plan.phases.find((p) => week.week >= p.weeks[0] && week.week <= p.weeks[1])!;
  const progress = useMemo(() => {
    const total = plan.weeks.reduce((n, w) => n + w.tasks.length, 0);
    return done.size / total;
  }, [done, plan]);

  return (
    <div className="wrap pb-6 pt-10 sm:pt-14">
      <section>
        <p className="text-[15px] text-muted">{greeting(nowWeek)}</p>
        <h1 className="mt-2 font-art text-[clamp(46px,9vw,108px)] leading-[1.08] tracking-wide">四十周，飞往新加坡。</h1>
        <p className="mt-4 max-w-xl text-[clamp(17px,2vw,20px)] leading-relaxed text-muted">
          先找回手写代码的能力，再打牢算法和大模型，最后带着一个多模态作品入学。
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#pass" className="btn">看本周登机牌</a>
          <Link to="/route" className="btn-line">查看全部航程</Link>
        </div>
      </section>

      <section className="card relative mt-8 overflow-hidden shadow-soft">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-chart/[.07] to-transparent" />
        <div className="cloud left-0 top-6 h-10 w-56" style={{ animationDuration: "95s" }} />
        <div className="cloud left-0 top-24 h-8 w-40" style={{ animationDuration: "70s", animationDelay: "-30s" }} />
        <div className="cloud left-0 top-40 h-12 w-72" style={{ animationDuration: "120s", animationDelay: "-70s" }} />
        <RouteMap progress={progress} phases={plan.phases} onStunt={() => claim.mutate("stunt")} />
        <Readouts stats={stats} />
      </section>

      <section id="pass" className="mt-16 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-title">本周登机牌</h2>
          <p className="text-sm text-muted">完成本周全部任务，存根上会盖一个章。</p>
        </div>
        <BoardingPass week={week} phase={phase} />
        <ul className="card mt-3.5 px-6 py-1">
          {week.tasks.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-title">起飞前检查</h2>
          <p className="text-sm text-muted">每天开始学习前拨一遍开关，第二天自动复位。</p>
        </div>
        <Preflight />
      </section>
    </div>
  );
}
