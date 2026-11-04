import type { Stats } from "@fp/shared";
import { cn } from "../lib/ui";

function paceText(s: Stats): { value: string; note: string; tone?: "good" | "warn" } {
  switch (s.pace.kind) {
    case "waiting": return { value: "等待起飞", note: `还有 ${s.daysToDeparture} 天` };
    case "ahead": return { value: `顺风 +${s.pace.weeks} 周`, note: "比计划领先", tone: "good" };
    case "on": return { value: "航线正常", note: "和计划同步", tone: "good" };
    case "behind": return { value: `逆风 −${s.pace.weeks} 周`, note: "比计划落后", tone: "warn" };
    case "arrived": return { value: "已抵达", note: "全部 40 周完成", tone: "good" };
  }
}

export function Readouts({ stats }: { stats: Stats | undefined }) {
  const pace = stats ? paceText(stats) : null;
  const hours = stats ? stats.totalMinutes / 60 : 0;
  const cells = [
    { value: stats ? `${stats.pct}%` : "–", note: "任务已完成" },
    { value: pace?.value ?? "–", note: pace?.note ?? "按计划的进度", tone: pace?.tone },
    { value: stats ? `${stats.weeksLeft} 周` : "–", note: "距离入学" },
    { value: stats ? `${hours < 10 ? hours.toFixed(1) : Math.round(hours)} h` : "–", note: "累计手飞时间" },
  ];
  return (
    <div className="relative grid grid-cols-2 border-t border-rule md:grid-cols-4">
      {cells.map((c, i) => (
        <div key={i} className={cn("flex min-w-0 flex-col gap-0.5 px-5 py-4", i % 2 === 1 && "border-l border-rule", i >= 2 && "max-md:border-t md:border-l")}>
          <b className={cn("font-code text-[30px] font-semibold leading-tight tabular-nums", c.tone === "good" && "text-ok", c.tone === "warn" && "text-amber")}>{c.value}</b>
          <span className="text-[13px] text-muted">{c.note}</span>
        </div>
      ))}
    </div>
  );
}
