import { useStats } from "../api/hooks";
import { Heatmap, HoursCard, Logbook, ManualLog } from "../components/LogPanels";
import { PomodoroTimer } from "../components/PomodoroTimer";

export function LogPage() {
  const { data: stats } = useStats();
  return (
    <div className="wrap pb-6 pt-10 sm:pt-14">
      <h1 className="page-title">飞行日志。</h1>
      <p className="lede">飞行员会记录关掉自动驾驶、亲手操纵飞机的时间。你记录的是不用 AI、亲手写代码的时间。开一个番茄钟，专注结束会自动记进来。</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <PomodoroTimer />
        <div className="flex flex-col gap-4">
          <HoursCard stats={stats} />
          <ManualLog />
        </div>
      </div>

      <section className="mt-14">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-title">40 周手飞热力图</h2>
          <p className="text-sm text-muted">每一格是一天，颜色越深，亲手写代码的时间越长</p>
        </div>
        <Heatmap />
      </section>

      <section className="mt-14">
        <h2 className="section-title mb-4">最近的记录</h2>
        <Logbook />
      </section>
    </div>
  );
}
