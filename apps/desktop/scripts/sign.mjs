// Ad-hoc sign the packaged app. Apple Silicon refuses to run an app whose signature no longer
// matches its contents, and packaging changes the contents of the stock Electron binary.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const release = path.resolve("release");
const outDir = readdirSync(release).find((d) => d.startsWith("mac"));
if (!outDir) throw new Error("No mac build found in release/");
const appName = readdirSync(path.join(release, outDir)).find((f) => f.endsWith(".app"));
if (!appName) throw new Error(`No .app found in release/${outDir}`);
const appPath = path.join(release, outDir, appName);

execFileSync("codesign", ["--force", "--deep", "--sign", "-", appPath], { stdio: "inherit" });
console.log(`Signed (ad-hoc): ${appPath}`);
