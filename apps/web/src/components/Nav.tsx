import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useStats } from "../api/hooks";
import { useNow } from "../hooks/useNow";
import { cn, PLANE_PATH } from "../lib/ui";
import { formatClock, timeLeft, useTimer } from "../store/timer";

const TABS = [
  { to: "/", label: "首页" },
  { to: "/route", label: "航程" },
  { to: "/log", label: "飞行日志" },
  { to: "/passport", label: "护照" },
];

const ease = [0.16, 1, 0.3, 1] as const;

export function Nav() {
  const { pathname } = useLocation();
  const { data: stats } = useStats();
  const timer = useTimer();
  useNow(timer.running, 1000);
  const frac = stats ? stats.done / stats.total : 0;

  return (
    <header className="app-drag sticky top-0 z-30 border-b border-rule bg-paper/80 backdrop-blur-md" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="wrap nav-wrap flex h-16 items-center justify-between gap-4 max-[460px]:justify-center">
        <Link to="/" className="flex items-baseline gap-3 max-[460px]:hidden">
          <span className="font-art text-[22px] leading-none">AI 硕士备战</span>
          <span className="hidden font-code text-sm font-semibold tracking-wider text-muted sm:inline">NKG – SIN</span>
        </Link>
        <nav className="flex gap-1" aria-label="页面">
          {TABS.map((t) => {
            const active = t.to === "/" ? pathname === "/" : pathname.startsWith(t.to);
            return (
              <Link key={t.to} to={t.to} aria-current={active ? "page" : undefined} className="relative rounded-full px-3 py-1.5 text-[15px]">
                {active && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className={cn("relative transition-colors", active ? "text-panel" : "text-muted hover:text-ink")}>
                  {t.label}
                  {t.to === "/log" && timer.running && (
                    <span className={cn("ml-1.5 font-code text-sm font-semibold tabular-nums", active ? "text-panel" : "text-route")}>
                      {formatClock(timeLeft(timer))}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
      {/* Progress along the whole route, with a tiny plane riding the front edge. */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5" aria-hidden>
        <motion.div className="h-full bg-route" initial={false} animate={{ width: `${frac * 100}%` }} transition={{ duration: 1, ease }} />
        <motion.svg viewBox="-34 -34 68 68" className="absolute -top-[7px] -ml-2 h-4 w-4 text-route" initial={false} animate={{ left: `${frac * 100}%` }} transition={{ duration: 1, ease }}>
          <path fill="currentColor" d={PLANE_PATH} />
        </motion.svg>
      </div>
    </header>
  );
}
