// electron-builder settings. The Electron version is read from the installed package
// because npm workspaces hoist it to the repo root, where electron-builder does not look.
const electronVersion = require("electron/package.json").version;

module.exports = {
  appId: "com.taylorfourier.flightplan",
  productName: "飞往新加坡",
  electronVersion,
  directories: { output: "release", buildResources: "build" },
  files: ["dist/**/*", "package.json"],
  extraResources: [
    { from: "../web/dist", to: "web" },
    // The Prisma client and its native query engine, resolved from Resources/node_modules at runtime.
    { from: "../../node_modules/@prisma/client", to: "node_modules/@prisma/client" },
    { from: "../../node_modules/.prisma/client", to: "node_modules/.prisma/client" },
  ],
  npmRebuild: false,
  mac: {
    target: [{ target: "dir", arch: ["arm64"] }],
    category: "public.app-category.education",
    icon: "build/icon.png",
    darkModeSupport: true,
    // Personal build: no Apple developer certificate. scripts/sign.mjs ad-hoc signs the result.
    identity: null,
  },
};
