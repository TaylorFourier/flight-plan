import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { animate, motion, useAnimationControls, useMotionValue, useMotionValueEvent } from "framer-motion";
import type { Phase } from "@fp/shared";
import { toast } from "../store/toast";
import { PLANE_PATH, prefersReducedMotion, tokenColor } from "../lib/ui";

const ROUTE = "M 110 226 C 340 40, 660 40, 890 226";
const NKG_LAT = 31.74;
const SIN_LAT = 1.36;

/** Where the plane was last drawn, so returning to the home page flies on from there. */
let lastShown: number | null = null;

const STUNT_LINES = ["机长，请专心学习。", "再点它就要晕机了。", "好吧，最后一个特技。"];

type Props = { progress: number; phases: Phase[]; onStunt: () => void };

export function RouteMap({ progress, phases, onStunt }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const flownRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGGElement>(null);
  const tagRectRef = useRef<SVGRectElement>(null);
  const tagTextRef = useRef<SVGTextElement>(null);
  const roll = useAnimationControls();
  const rolls = useRef(0);

  const [scale, setScale] = useState(1); // viewBox units per CSS pixel
  const scaleRef = useRef(1);
  const p = useMotionValue(lastShown ?? 0);
  // The plane starts small (on the ground) only on the very first visit.
  const lift = useMotionValue(lastShown === null ? 0.62 : 1);

  const stars = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
    return Array.from({ length: 60 }, () => ({ x: rnd() * 1000, y: rnd() * 170, r: 0.5 + rnd() * 1.1, o: 0.2 + rnd() * 0.55, d: 2.5 + rnd() * 4, delay: -rnd() * 5 }));
  }, []);

  function draw() {
    const path = pathRef.current;
    if (!path || !planeRef.current) return;
    const len = path.getTotalLength();
    const pv = Math.min(1, Math.max(0, p.get()));
    // Park the plane just inside each end so it never covers the NKG / SIN labels.
    const l = len * Math.min(0.965, Math.max(0.035, pv));
    const pt = path.getPointAtLength(l);
    const a = path.getPointAtLength(Math.max(0, l - 1.5));
    const b = path.getPointAtLength(Math.min(len, l + 1.5));
    const ang = pv >= 1 ? 12 : (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    const fs = scaleRef.current;
    const lf = lift.get();
    const size = ((svgRef.current?.clientWidth ?? 1000) < 600 ? 40 : 56) / 64;
    const s = size * fs * lf;
    planeRef.current.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${ang}) scale(${s})`);
    const off = lf * 5 * fs;
    shadowRef.current?.setAttribute("transform", `translate(${pt.x + off} ${pt.y + off * 1.9}) rotate(${ang}) scale(${s * 0.92})`);
    flownRef.current?.setAttribute("stroke-dasharray", `${l} ${len + 10}`);

    const tag = tagTextRef.current;
    const rect = tagRectRef.current;
    if (tag && rect) {
      tag.textContent = pv <= 0 ? "准备起飞" : pv >= 1 ? "已抵达新加坡" : `你在第 ${Math.max(1, Math.round(pv * 40))} 周`;
      tag.setAttribute("font-size", String(13 * fs));
      const tw = tag.getComputedTextLength() + 22 * fs;
      const th = 26 * fs;
      const ty = pt.y - 44 * fs;
      const tx = Math.min(Math.max(pt.x, tw / 2 + 4), 996 - tw / 2);
      rect.setAttribute("x", String(tx - tw / 2));
      rect.setAttribute("y", String(ty - th / 2));
      rect.setAttribute("width", String(tw));
      rect.setAttribute("height", String(th));
      rect.setAttribute("rx", String(th / 2));
      tag.setAttribute("x", String(tx));
      tag.setAttribute("y", String(ty));
    }
  }

  useMotionValueEvent(p, "change", draw);
  useMotionValueEvent(lift, "change", draw);

  // Keep labels and the plane the same on-screen size at every width.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(() => {
      const w = svg.clientWidth || 1000;
      scaleRef.current = 1000 / w;
      setScale(1000 / w);
      draw();
    });
    ro.observe(svg);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to the current progress: a take-off the first time, a short hop after that.
  useEffect(() => {
    if (prefersReducedMotion()) {
      p.set(progress);
      lift.set(1);
      lastShown = progress;
      return;
    }
    const from = p.get();
    const takeoff = lift.get() < 1;
    const flight = animate(p, progress, {
      duration: takeoff ? 1.6 + 2.2 * Math.abs(progress - from) : Math.max(0.7, Math.abs(progress - from) * 4.2),
      delay: takeoff ? 0.3 : 0.15,
      ease: [0.65, 0, 0.35, 1],
    });
    const climb = takeoff ? animate(lift, 1, { duration: 1.2, delay: 0.3, ease: "easeOut" }) : null;
    return () => {
      flight.stop();
      climb?.stop();
      lastShown = p.get();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  useEffect(() => () => void (lastShown = p.get()), [p]);

  function stunt() {
    if (prefersReducedMotion()) return;
    void roll.start({ scaleY: [1, -1, 1], scale: [1, 1.18, 1], transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } });
    rolls.current += 1;
    if (rolls.current <= 3) toast(STUNT_LINES[rolls.current - 1]);
    if (rolls.current === 3) setTimeout(onStunt, 1100);
  }

  const lat = (l: number) => 110 + (780 * (NKG_LAT - l)) / (NKG_LAT - SIN_LAT);

  return (
    <svg ref={svgRef} viewBox="0 0 1000 332"className="relative block h-auto w-full" role="img" aria-label="从南京飞往新加坡的航线，飞机停在你当前完成进度的位置">
      <defs>
        <filter id="plane-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <linearGradient id="fuse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#C9D3E0" />
        </linearGradient>
      </defs>

      <g style={{ opacity: "var(--stars)" }}>
        {stars.map((s, i) => (
          <circle key={i} className="star" cx={s.x} cy={s.y} r={s.r} fill="#fff" style={{ ["--o" as string]: s.o, ["--d" as string]: `${s.d}s`, opacity: s.o, animationDelay: `${s.delay}s` }} />
        ))}
      </g>

      {[30, 25, 20, 15, 10, 5].map((l) => (
        <g key={l}>
          <line x1={lat(l)} y1={20} x2={lat(l)} y2={262} stroke="rgb(var(--c-rule))" strokeDasharray="2 5" />
          <text x={lat(l)} y={288} textAnchor="middle" fill="rgb(var(--c-muted))" fontSize={12 * scale} fontFamily="Barlow Condensed, sans-serif">
            {l}°N
          </text>
        </g>
      ))}

      <path ref={pathRef} d={ROUTE} fill="none" stroke="none" />
      <path d={ROUTE} fill="none" stroke="rgb(var(--c-muted))" strokeWidth={1.6} strokeLinecap="round" strokeDasharray="1 8" opacity={0.7} />
      <path ref={flownRef} d={ROUTE} fill="none" stroke="rgb(var(--c-route))" strokeWidth={3.5} strokeLinecap="round" strokeDasharray="0 2000" />

      {phases.slice(0, 3).map((ph) => (
        <PhaseDot key={ph.id} pathRef={pathRef} at={ph.weeks[1] / 40} color={tokenColor(ph.color)} />
      ))}

      {/* City labels sit on the outer side of each end, clear of the parked plane; the Chinese name drops out on narrow screens. */}
      {([[110, "NKG", "南京", "end"], [890, "SIN", "新加坡", "start"]] as const).map(([x, code, cn, anchor]) => {
        const tx = anchor === "end" ? x - 16 : x + 16;
        return (
          <g key={code}>
            <rect x={x - 6} y={220} width={12} height={12} fill="rgb(var(--c-ink))" transform={`rotate(45 ${x} 226)`} />
            <text x={tx} y={226 + 6 * scale} textAnchor={anchor} fill="rgb(var(--c-ink))" fontSize={20 * scale} fontWeight={700} fontFamily="Barlow Condensed, sans-serif">
              {code}
            </text>
            {scale < 1.8 && (
              <text x={tx} y={226 + 24 * scale} textAnchor={anchor} fill="rgb(var(--c-muted))" fontSize={13 * scale}>
                {cn}
              </text>
            )}
          </g>
        );
      })}

      <g ref={shadowRef} opacity={0.26}>
        <path d={PLANE_PATH} fill="#000" filter="url(#plane-soft)" />
      </g>
      <g ref={planeRef} className="cursor-pointer" role="button" tabIndex={0} aria-label="小飞机" onClick={stunt} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), stunt())}>
        <g className="bob">
          <motion.g animate={roll} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <circle r={34} fill="transparent" />
            <path d="M6-3.4L-9-28h-6l6 24.6zM6 3.4L-9 28h-6l6-24.6zM-22-3.4l-5-7h-4l3 7.4zM-22 3.4l-5 7h-4l3-7.4z" fill="#D5DDE8" stroke="#7C8A9C" strokeWidth={0.6} />
            <rect x={-4} y={-15.5} width={9} height={4} rx={2} fill="#8E9BAD" />
            <rect x={-4} y={11.5} width={9} height={4} rx={2} fill="#8E9BAD" />
            <path d="M30 0c0-2.6-3.6-3.4-7.6-3.4H-22c-4 0-7 1.6-7 3.4s3 3.4 7 3.4h44.4C26.4 3.4 30 2.6 30 0z" fill="url(#fuse)" stroke="#7C8A9C" strokeWidth={0.6} />
            <path d="M-24-1.2h14v2.4h-14z" fill="rgb(var(--c-route))" />
            <path d="M27.6-1.2c-.8-.9-2.4-1.3-4-1.3v5c1.6 0 3.2-.4 4-1.3z" fill="#2B3A52" />
            <circle className="navlight" cx={-12} cy={-27} r={1.7} fill="#FF453A" />
            <circle className="navlight" cx={-12} cy={27} r={1.7} fill="#30D158" style={{ animationDelay: ".1s" }} />
            <circle className="navlight" cx={-29} cy={0} r={1.3} fill="#FFD60A" />
          </motion.g>
        </g>
      </g>
      <g pointerEvents="none">
        <rect ref={tagRectRef} fill="rgb(var(--c-ink))" />
        <text ref={tagTextRef} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--c-panel))" fontWeight={600} />
      </g>
    </svg>
  );
}

function PhaseDot({ pathRef, at, color }: { pathRef: RefObject<SVGPathElement>; at: number; color: string }) {
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const path = pathRef.current;
    if (path) setPt(path.getPointAtLength(path.getTotalLength() * at));
  }, [pathRef, at]);
  if (!pt) return null;
  return <circle cx={pt.x} cy={pt.y} r={4} fill="rgb(var(--c-panel))" stroke={color} strokeWidth={2} />;
}
