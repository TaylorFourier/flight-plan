import type { AppState, MutationResult, Plan, PomodoroMode, Preflight, StampView, Stats } from "@fp/shared";

export class ApiError extends Error {}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("连不上本地服务器。请在项目目录运行 npm run dev。");
  }
  if (!res.ok) {
    let message = `请求失败（${res.status}）`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch { /* keep the generic message */ }
    throw new ApiError(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ ok: boolean; today: string }>("GET", "/api/health"),
  plan: () => request<Plan>("GET", "/api/plan"),
  state: () => request<AppState>("GET", "/api/state"),
  stats: () => request<Stats>("GET", "/api/stats"),
  stamps: () => request<StampView[]>("GET", "/api/stamps"),
  preflight: () => request<Preflight>("GET", "/api/preflight"),

  setTask: (taskId: string, done: boolean) =>
    request<MutationResult<{ done: string[] }>>("PUT", `/api/tasks/${encodeURIComponent(taskId)}`, { done }),
  setLog: (date: string, minutes: number) =>
    request<MutationResult<{ logs: Record<string, number> }>>("PUT", `/api/logs/${date}`, { minutes }),
  deleteLog: (date: string) =>
    request<MutationResult<{ logs: Record<string, number> }>>("DELETE", `/api/logs/${date}`),
  pomodoro: (p: { mode: PomodoroMode; minutes: number; completed: boolean; startedAt: string }) =>
    request<MutationResult<{ logs: Record<string, number>; pomodorosToday: number }>>("POST", "/api/pomodoros", p),
  setPreflight: (items: Preflight["items"]) => request<Preflight>("PUT", "/api/preflight", { items }),
  claimStamp: (id: string) => request<MutationResult<object>>("POST", `/api/stamps/${id}/claim`),
};
