import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import { z, ZodError } from "zod";
import { CLAIMABLE_STAMPS, PLAN, TASK_ID_SET, isISODate, todayISO } from "@fp/shared";
import { computeStats } from "./domain/stats";
import * as repo from "./repo";

const isoDate = z.string().refine(isISODate, "日期格式应为 YYYY-MM-DD");

const schemas = {
  taskParams: z.object({ taskId: z.string().refine((id) => TASK_ID_SET.has(id), "没有这个任务") }),
  taskBody: z.object({ done: z.boolean() }),
  dateParams: z.object({ date: isoDate }),
  logBody: z.object({ minutes: z.number().int().min(0).max(900) }),
  pomodoroBody: z.object({
    mode: z.enum(["focus", "short", "long"]),
    minutes: z.number().int().min(0).max(180),
    completed: z.boolean(),
    startedAt: z.string().datetime(),
  }),
  preflightBody: z.object({ items: z.tuple([z.boolean(), z.boolean(), z.boolean()]) }),
  stampParams: z.object({ id: z.string().refine((id) => CLAIMABLE_STAMPS.has(id), "这枚印章不能直接领取") }),
};

export type AppOptions = { logger?: boolean | { level: string }; today?: () => string };

export function buildApp(opts: AppOptions = {}): FastifyInstance {
  const app = Fastify({ logger: opts.logger ?? false });
  const today = opts.today ?? (() => todayISO());

  app.register(cors, { origin: true });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(400).send({ error: "请求参数不对", issues: err.issues.map((i) => i.message) });
    }
    app.log.error(err);
    return reply.status(500).send({ error: "服务器出错了，稍后再试" });
  });

  async function stats() {
    const day = today();
    const [done, lg, pomos] = await Promise.all([repo.doneSet(), repo.logs(), repo.pomodorosOn(day)]);
    return computeStats(done, lg, day, pomos);
  }

  app.get("/api/health", async () => ({ ok: true, today: today() }));

  app.get("/api/plan", async () => PLAN);

  app.get("/api/state", async () => {
    const [done, lg] = await Promise.all([repo.doneSet(), repo.logs()]);
    return { done: [...done], logs: lg };
  });

  app.get("/api/stats", stats);

  app.put("/api/tasks/:taskId", async (req) => {
    const { taskId } = schemas.taskParams.parse(req.params);
    const { done } = schemas.taskBody.parse(req.body);
    await repo.setTask(taskId, done);
    const newStamps = await repo.syncStamps(today());
    return { done: [...(await repo.doneSet())], newStamps };
  });

  app.get("/api/logs", async () => repo.logs());

  app.put("/api/logs/:date", async (req) => {
    const { date } = schemas.dateParams.parse(req.params);
    const { minutes } = schemas.logBody.parse(req.body);
    await repo.setLog(date, minutes);
    const newStamps = await repo.syncStamps(today());
    return { logs: await repo.logs(), newStamps };
  });

  app.delete("/api/logs/:date", async (req) => {
    const { date } = schemas.dateParams.parse(req.params);
    await repo.setLog(date, 0);
    return { logs: await repo.logs(), newStamps: [] };
  });

  /** A finished or abandoned pomodoro. Focus minutes are added to today's flight log. */
  app.post("/api/pomodoros", async (req) => {
    const body = schemas.pomodoroBody.parse(req.body);
    const day = today();
    await repo.recordPomodoro({ date: day, mode: body.mode, minutes: body.minutes, completed: body.completed, startedAt: new Date(body.startedAt) });
    if (body.mode === "focus" && body.minutes > 0) await repo.addLogMinutes(day, body.minutes);
    const newStamps = await repo.syncStamps(day);
    return { logs: await repo.logs(), pomodorosToday: await repo.pomodorosOn(day), newStamps };
  });

  app.get("/api/stamps", async () => {
    await repo.syncStamps(today());
    return repo.stampViews();
  });

  app.post("/api/stamps/:id/claim", async (req) => {
    const { id } = schemas.stampParams.parse(req.params);
    return { newStamps: await repo.claimStamp(id, today()) };
  });

  app.get("/api/preflight", async () => repo.getPreflight(today()));

  app.put("/api/preflight", async (req) => {
    const { items } = schemas.preflightBody.parse(req.body);
    return repo.setPreflight(today(), items);
  });

  // In production the server also serves the built web app.
  const webDist = resolve(dirname(fileURLToPath(import.meta.url)), "../../web/dist");
  if (process.env.NODE_ENV === "production" && existsSync(webDist)) {
    app.register(fastifyStatic, { root: webDist });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith("/api/")) return reply.status(404).send({ error: "没有这个接口" });
      return reply.sendFile("index.html");
    });
  }

  return app;
}
