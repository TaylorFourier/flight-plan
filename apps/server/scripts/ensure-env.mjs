// Create apps/server/.env from .env.example on first setup.
import { copyFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const env = resolve(root, ".env");
if (!existsSync(env)) {
  copyFileSync(resolve(root, ".env.example"), env);
  console.log("Created apps/server/.env from .env.example");
}
