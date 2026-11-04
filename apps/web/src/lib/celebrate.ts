import confetti from "canvas-confetti";
import type { StampDef } from "@fp/shared";
import { toast } from "../store/toast";
import { prefersReducedMotion } from "./ui";

/** Toast and a burst of confetti in stamp colours when new stamps arrive. */
export function celebrate(stamps: StampDef[]) {
  if (!stamps.length) return;
  toast(`获得印章：${stamps.map((s) => s.name).join("、")}`, "stamp");
  if (prefersReducedMotion()) return;
  const css = getComputedStyle(document.documentElement);
  const colors = ["route", "chart", "amber", "ok"].map((t) => {
    const [r, g, b] = css.getPropertyValue(`--c-${t}`).trim().split(/\s+/).map(Number);
    return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  });
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.75 }, colors, scalar: 0.9, disableForReducedMotion: true });
}
