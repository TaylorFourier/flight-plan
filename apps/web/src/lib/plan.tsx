import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Plan } from "@fp/shared";
import { useAppState } from "../api/hooks";

const PlanContext = createContext<Plan | null>(null);

export function PlanProvider({ plan, children }: { plan: Plan; children: ReactNode }) {
  return <PlanContext.Provider value={plan}>{children}</PlanContext.Provider>;
}

export function usePlan(): Plan {
  const plan = useContext(PlanContext);
  if (!plan) throw new Error("usePlan must be used inside PlanProvider");
  return plan;
}

/** Ticked tasks and logs, with an empty fallback while loading. */
export function useProgress() {
  const { data } = useAppState();
  return useMemo(() => ({ done: new Set(data?.done ?? []), logs: data?.logs ?? {}, loaded: !!data }), [data]);
}

export const countDone = (ids: string[], done: Set<string>) => ids.reduce((n, id) => n + (done.has(id) ? 1 : 0), 0);
