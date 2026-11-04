/** Colours are CSS variables (RGB channels) so light/dark switch in one place: src/index.css. */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: token("paper"),
        panel: token("panel"),
        ink: token("ink"),
        muted: token("muted"),
        rule: token("rule"),
        route: token("route"),
        chart: token("chart"),
        ok: token("ok"),
        amber: token("amber"),
        job: token("job"),
      },
      fontFamily: {
        art: ['"ZCOOL QingKe HuangYou"', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', "sans-serif"],
        code: ['"Barlow Condensed"', '"DIN Condensed"', '"Arial Narrow"', "sans-serif"],
        sans: ["-apple-system", "BlinkMacSystemFont", '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        lift: "0 24px 48px -28px rgb(var(--c-shadow) / 0.45)",
        soft: "0 10px 30px -20px rgb(var(--c-shadow) / 0.35)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(.16,1,.3,1)",
      },
    },
  },
  plugins: [],
};
