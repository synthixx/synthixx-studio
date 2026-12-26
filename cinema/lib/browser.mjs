// The one place that starts a browser: env CHROME, Playwright's own, then the installed Chrome or Edge.
import { chromium } from "playwright";
export async function launch(opts = {}) { const why = [];
  for (const o of [process.env.CHROME && { executablePath: process.env.CHROME }, {}, { channel: "chrome" }, { channel: "msedge" }]) if (o) try { return await chromium.launch({ ...opts, ...o }); } catch (e) { why.push(String(e.message).split("\n")[0]); }
  throw new Error("No browser found. Install Chrome, run: npx playwright install chromium, or set CHROME=/path/to/chrome (" + why.join("; ") + ")"); }
