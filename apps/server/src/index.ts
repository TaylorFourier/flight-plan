import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "./app";

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "127.0.0.1";
const webDist = process.env.NODE_ENV === "production" ? resolve(dirname(fileURLToPath(import.meta.url)), "../../web/dist") : undefined;

// Request logs are noisy next to Vite; set LOG_LEVEL=info to see them.
const app = buildApp({ logger: { level: process.env.LOG_LEVEL ?? "warn" }, webDist });

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
