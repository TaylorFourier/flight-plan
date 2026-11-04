// Bundle the Electron main process (with the whole Fastify server inside) and the preload script,
// and generate the SQLite schema the app creates on first launch.
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("dist", { recursive: true });

const sql = execSync("npx prisma migrate diff --from-empty --to-schema-datamodel ../server/prisma/schema.prisma --script", {
  encoding: "utf8",
  env: { ...process.env, DATABASE_URL: "file:./unused.db" },
});
writeFileSync("dist/schema.sql", sql);

const common = { bundle: true, platform: "node", target: "node20", format: "cjs", logLevel: "info" };

// Prisma loads a native engine at runtime, so it stays outside the bundle and ships next to it.
await build({ ...common, entryPoints: ["src/main.ts"], outfile: "dist/main.cjs", external: ["electron", "@prisma/client", ".prisma/client"] });
await build({ ...common, entryPoints: ["src/preload.ts"], outfile: "dist/preload.cjs", external: ["electron"] });
