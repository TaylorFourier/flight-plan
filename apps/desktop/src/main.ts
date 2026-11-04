import { app, BrowserWindow, ipcMain, Menu, nativeImage, nativeTheme, Notification, shell, Tray } from "electron";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { FastifyInstance } from "fastify";

/** Fixed port so the page origin, and the timer kept in localStorage, stay the same between launches. */
const PREFERRED_PORT = 47321;

let win: BrowserWindow | null = null;
let tray: Tray | null = null;
let server: FastifyInstance | null = null;
let origin = "";
let quitting = false;

// Data (the SQLite file, window state) lives in ~/Library/Application Support/飞往新加坡.
app.setName("飞往新加坡");
app.setPath("userData", path.join(app.getPath("appData"), "飞往新加坡"));

if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => showWindow());

/** Turn Prisma's generated schema into idempotent statements, so every launch can run them safely. */
function schemaStatements(sql: string): string[] {
  return sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) =>
      s
        .replace(/^CREATE TABLE "/, 'CREATE TABLE IF NOT EXISTS "')
        .replace(/^CREATE (UNIQUE )?INDEX "/, (_m, unique = "") => `CREATE ${unique}INDEX IF NOT EXISTS "`),
    );
}

async function startServer(): Promise<number> {
  const dataDir = app.getPath("userData");
  mkdirSync(dataDir, { recursive: true });
  process.env.DATABASE_URL = `file:${path.join(dataDir, "flight-plan.db")}`;

  // Imported only after DATABASE_URL is set: the Prisma client reads it when created.
  const { prisma } = await import("../../server/src/db");
  for (const stmt of schemaStatements(readFileSync(path.join(__dirname, "schema.sql"), "utf8"))) {
    await prisma.$executeRawUnsafe(stmt);
  }

  const { buildApp } = await import("../../server/src/app");
  const webDist = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "../../web/dist");
  server = buildApp({ webDist, logger: { level: "warn" } });
  try {
    await server.listen({ port: PREFERRED_PORT, host: "127.0.0.1" });
  } catch {
    await server.listen({ port: 0, host: "127.0.0.1" });
  }
  const addr = server.server.address();
  return typeof addr === "object" && addr ? addr.port : PREFERRED_PORT;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1240,
    height: 860,
    minWidth: 420,
    minHeight: 560,
    title: "飞往新加坡",
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 18, y: 24 },
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#0D1520" : "#EEF2F4",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      // Keep the pomodoro ticking on time while the window is hidden.
      backgroundThrottling: false,
    },
  });
  win.loadURL(`${origin}/`);
  win.once("ready-to-show", () => win?.show());

  // Links to course sites open in the default browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith(origin)) {
      e.preventDefault();
      void shell.openExternal(url);
    }
  });

  // Closing hides the window so a running pomodoro keeps going; ⌘Q quits.
  win.on("close", (e) => {
    if (!quitting) {
      e.preventDefault();
      win?.hide();
    }
  });
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function buildTray() {
  tray = new Tray(nativeImage.createEmpty());
  tray.setTitle("✈︎");
  tray.setToolTip("飞往新加坡");
  const refreshMenu = () =>
    tray?.setContextMenu(
      Menu.buildFromTemplate([
        { label: "打开飞往新加坡", click: showWindow },
        { type: "separator" },
        {
          label: "登录时自动打开",
          type: "checkbox",
          checked: app.getLoginItemSettings().openAtLogin,
          click: (item) => {
            app.setLoginItemSettings({ openAtLogin: item.checked, openAsHidden: true });
            refreshMenu();
          },
        },
        { type: "separator" },
        { label: "退出", accelerator: "Command+Q", click: () => app.quit() },
      ]),
    );
  refreshMenu();
}

ipcMain.on("tray-title", (_e, text: unknown) => {
  if (typeof text === "string") tray?.setTitle(text.slice(0, 24));
});
ipcMain.on("notify", (_e, msg: unknown) => {
  const { title, body } = (msg ?? {}) as { title?: unknown; body?: unknown };
  if (typeof title === "string" && Notification.isSupported()) {
    new Notification({ title, body: typeof body === "string" ? body : "" }).show();
  }
});

app.whenReady().then(async () => {
  try {
    origin = `http://127.0.0.1:${await startServer()}`;
  } catch (err) {
    const { dialog } = await import("electron");
    dialog.showErrorBox("飞往新加坡无法启动", `本地数据服务没能启动：\n${String(err)}`);
    app.exit(1);
    return;
  }
  buildTray();
  createWindow();
  app.on("activate", showWindow);
});

app.on("before-quit", () => {
  quitting = true;
});
app.on("will-quit", () => {
  void server?.close();
});
// Stay in the menu bar when the window is closed, like most Mac apps.
app.on("window-all-closed", () => {});
