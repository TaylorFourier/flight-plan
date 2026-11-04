// Render build/icon.png (1024×1024) with Electron itself, so no image tools are needed.
// Run: npm run icon -w @fp/desktop
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const PLANE =
  "M30 0c0-2.6-3.6-3.4-7.6-3.4H6L-9-28h-6l6 24.6H-22l-5-7h-4l3 10.4-3 10.4h4l5-7H-9L-15 28h6L6 3.4h16.4C26.4 3.4 30 2.6 30 0z";

// Apple's icon grid: an 824×824 rounded square centred on a 1024 canvas.
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#081326"/>
      <stop offset="1" stop-color="#1D3B6B"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="1" r="0.75">
      <stop offset="0" stop-color="#F06AAE" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#F06AAE" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="tile"><rect x="100" y="100" width="824" height="824" rx="185"/></clipPath>
    <linearGradient id="fuse" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9D3E0"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#tile)">
    <rect x="100" y="100" width="824" height="824" fill="url(#sky)"/>
    <rect x="100" y="100" width="824" height="824" fill="url(#glow)"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${100 + i * 103}" y1="100" x2="${100 + i * 103}" y2="924" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="3"/>`).join("")}
    ${Array.from({ length: 9 }, (_, i) => `<line x1="100" y1="${100 + i * 103}" x2="924" y2="${100 + i * 103}" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="3"/>`).join("")}
    <circle cx="250" cy="250" r="5" fill="#fff" opacity=".7"/><circle cx="760" cy="210" r="4" fill="#fff" opacity=".6"/>
    <circle cx="640" cy="320" r="3" fill="#fff" opacity=".5"/><circle cx="330" cy="400" r="3" fill="#fff" opacity=".45"/>
    <path d="M 210 760 C 330 420, 690 420, 814 760" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 34"/>
    <path d="M 210 760 C 290 535, 420 470, 520 468" fill="none" stroke="#F06AAE" stroke-width="22" stroke-linecap="round"/>
    <rect x="192" y="742" width="36" height="36" fill="#FFE3A3" transform="rotate(45 210 760)"/>
    <rect x="796" y="742" width="36" height="36" fill="#FFE3A3" transform="rotate(45 814 760)"/>
    <g transform="translate(560 452) rotate(-16) scale(6.4)">
      <path d="${PLANE}" fill="#000" opacity=".25" transform="translate(3 6)"/>
      <path d="M6-3.4L-9-28h-6l6 24.6zM6 3.4L-9 28h-6l6-24.6zM-22-3.4l-5-7h-4l3 7.4zM-22 3.4l-5 7h-4l3-7.4z" fill="#D5DDE8"/>
      <rect x="-4" y="-15.5" width="9" height="4" rx="2" fill="#8E9BAD"/><rect x="-4" y="11.5" width="9" height="4" rx="2" fill="#8E9BAD"/>
      <path d="M30 0c0-2.6-3.6-3.4-7.6-3.4H-22c-4 0-7 1.6-7 3.4s3 3.4 7 3.4h44.4C26.4 3.4 30 2.6 30 0z" fill="url(#fuse)"/>
      <path d="M-24-1.2h14v2.4h-14z" fill="#F06AAE"/>
      <path d="M27.6-1.2c-.8-.9-2.4-1.3-4-1.3v5c1.6 0 3.2-.4 4-1.3z" fill="#2B3A52"/>
    </g>
  </g>
</svg>`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1024,
    height: 1024,
    show: false,
    transparent: true,
    frame: false,
    webPreferences: { offscreen: true },
  });
  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)}`);
  await new Promise((r) => setTimeout(r, 600));
  const image = await win.webContents.capturePage();
  const out = path.join(__dirname, "../build/icon.png");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, image.resize({ width: 1024, height: 1024, quality: "best" }).toPNG());
  console.log(`Wrote ${out}`);
  app.quit();
});
