import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppState, MutationResult, Preflight } from "@fp/shared";
import { api } from "./client";
import { celebrate } from "../lib/celebrate";
import { toast } from "../store/toast";

export const keys = {
  plan: ["plan"] as const,
  state: ["state"] as const,
  stats: ["stats"] as const,
  stamps: ["stamps"] as const,
  preflight: ["preflight"] as const,
  health: ["health"] as const,
};

export const usePlanQuery = () => useQuery({ queryKey: keys.plan, queryFn: api.plan, staleTime: Infinity });
export const useAppState = () => useQuery({ queryKey: keys.state, queryFn: api.state });
export const useStats = () => useQuery({ queryKey: keys.stats, queryFn: api.stats });
export const useStamps = () => useQuery({ queryKey: keys.stamps, queryFn: api.stamps });
export const usePreflight = () => useQuery({ queryKey: keys.preflight, queryFn: api.preflight });
export const useHealth = () =>
  useQuery({ queryKey: keys.health, queryFn: api.health, refetchInterval: 15_000, retry: false });

/** Everything derived from progress goes stale after a write. */
function useRefreshDerived() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: keys.stats });
    qc.invalidateQueries({ queryKey: keys.stamps });
  };
}

/** Tick or untick a task. The UI updates at once and rolls back if the server refuses. */
export function useToggleTask() {
  const qc = useQueryClient();
  const refresh = useRefreshDerived();
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) => api.setTask(id, done),
    onMutate: async ({ id, done }) => {
      await qc.cancelQueries({ queryKey: keys.state });
      const prev = qc.getQueryData<AppState>(keys.state);
      if (prev) {
        const next = new Set(prev.done);
        if (done) next.add(id); else next.delete(id);
        qc.setQueryData<AppState>(keys.state, { ...prev, done: [...next] });
      }
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.state, ctx.prev);
      toast(err.message, "error");
    },
    onSuccess: (res) => {
      qc.setQueryData<AppState>(keys.state, (old) => (old ? { ...old, done: res.done } : old));
      celebrate(res.newStamps);
    },
    onSettled: refresh,
  });
}

function useLogsWriter<V, R extends MutationResult<{ logs: Record<string, number> }>>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  const refresh = useRefreshDerived();
  return useMutation({
    mutationFn: fn,
    onError: (err) => toast(err.message, "error"),
    onSuccess: (res) => {
      qc.setQueryData<AppState>(keys.state, (old) => (old ? { ...old, logs: res.logs } : old));
      celebrate(res.newStamps);
    },
    onSettled: refresh,
  });
}

export const useSetLog = () => useLogsWriter(({ date, minutes }: { date: string; minutes: number }) => api.setLog(date, minutes));
export const useDeleteLog = () => useLogsWriter((date: string) => api.deleteLog(date));
export const useLogPomodoro = () => useLogsWriter(api.pomodoro);

export function useSetPreflight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.setPreflight,
    onMutate: (items) => {
      const prev = qc.getQueryData<Preflight>(keys.preflight);
      if (prev) qc.setQueryData<Preflight>(keys.preflight, { ...prev, items });
      return { prev };
    },
    onError: (err, _items, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.preflight, ctx.prev);
      toast(err.message, "error");
    },
    onSuccess: (p) => qc.setQueryData(keys.preflight, p),
  });
}

export function useClaimStamp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.claimStamp,
    onSuccess: (res) => {
      celebrate(res.newStamps);
      qc.invalidateQueries({ queryKey: keys.stamps });
    },
  });
}
