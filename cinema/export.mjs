#!/usr/bin/env node
// One finished video from a project: engine render (skipped when nothing in it changed) + everything on the timeline.
//   node cinema/export.mjs <projectDir> [--draft]      exit 3 = not approved (lib/approvals.mjs)
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
import { refusal, previewHash } from "./lib/approvals.mjs"; import { Timeline } from "./lib/timeline.mjs"; import { compose } from "./compose.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), dir = path.resolve(process.argv.slice(2).find(a => !a.startsWith("--")) || "."), draft = process.argv.includes("--draft"), rj = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const no = refusal(dir); if (no) { console.error("NOT APPROVED: " + no); process.exit(3); }
const spec = rj(path.join(dir, "video.json"), {}), name = spec.name ?? path.basename(dir), memo = path.join(dir, "build/last_render.json"), done = rj(memo, {}), hash = previewHash(dir), kind = draft ? "draft" : "final";
let base;
if (!spec.blank) {
  const [W, H] = spec.format === "9:16" ? [1080, 1920] : [1920, 1080]; base = draft ? `${name}_draft.mp4` : `${name}_${W}x${H}_60fps.mp4`;
  if (done[kind] === hash && fs.existsSync(path.join(dir, base))) console.log("[export] scenes unchanged, using the last render");
  else { const code = await new Promise(r => spawn(process.execPath, [path.join(HERE, "make.mjs"), dir, "--force", ...(draft ? ["--draft"] : [])], { stdio: "inherit" }).on("close", r)); if (code) process.exit(code); fs.writeFileSync(memo, JSON.stringify({ ...done, [kind]: hash })); }
}
const S = new Timeline(dir).s, edited = S.clips.some(c => !c.derived) || S.tracks.some(t => t.mute || (t.volume ?? 1) !== 1);
let file = base; if (spec.blank || edited) { const r = await compose(dir, { base, draft }); if (!r.ok) { console.error("ERROR: " + r.error); process.exit(1); } file = r.file; }
console.log("EXPORTED " + file);
