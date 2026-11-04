import type { ColorToken, Group } from "@fp/shared";

export const cn = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

/** CSS colour for a palette token, e.g. for inline SVG fills. */
export const tokenColor = (t: ColorToken, alpha = 1) => (alpha === 1 ? `rgb(var(--c-${t}))` : `rgb(var(--c-${t}) / ${alpha})`);

export const GROUP_COLOR: Record<Group, ColorToken> = {
  基础: "muted", 算法: "chart", 机器学习: "ok", 大模型: "route", 项目: "amber", 求职: "job",
};

/** Top-view airliner, nose pointing to +x, drawn in a 68×68 box centred on 0,0. */
export const PLANE_PATH =
  "M30 0c0-2.6-3.6-3.4-7.6-3.4H6L-9-28h-6l6 24.6H-22l-5-7h-4l3 10.4-3 10.4h4l5-7H-9L-15 28h6L6 3.4h16.4C26.4 3.4 30 2.6 30 0z";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const pad2 = (n: number) => String(n).padStart(2, "0");
