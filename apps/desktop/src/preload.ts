import { contextBridge, ipcRenderer } from "electron";

/** The small, fixed surface the web app may use inside the Mac app. */
contextBridge.exposeInMainWorld("desktop", {
  isDesktop: true,
  setTrayTitle: (text: string) => ipcRenderer.send("tray-title", text),
  notify: (title: string, body: string) => ipcRenderer.send("notify", { title, body }),
});
