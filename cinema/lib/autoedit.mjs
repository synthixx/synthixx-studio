// Deterministic "macro" edits. They use the same validated timeline ops as humans/agents, so every step is visible live and undoable.
// A small model only has to choose a style; no creative skill is needed to get a clean result.
import fs from "node:fs"; import path from "node:path";
import { Timeline } from "./timeline.mjs"; import { search, loadIndex } from "./library.mjs";
const rj = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
/* UI sounds only: scene changes stay silent (no whoosh, no swipe) */
const CUE_QUERY = { hit: "impact", tick: "counter tick", click: "ui click", pop: "pop", soft: "chime", fail: "glitch" };
const mine = (tl, track, by) => tl.s.clips.filter(c => c.track === track && !c.derived && (c.params?.auto || /-agent$/.test(c.by))).map(c => ({ op: "remove_clip", id: c.id }));   // a second run replaces the first instead of doubling it
export function planSfx(dir, { style = "subtle", by = "sfx-agent", root } = {}) {
  const tl = new Timeline(dir), own = tl.s.clips.filter(c => c.track === "X1" && !c.derived).map(c => ({ t: c.start + .06, kind: c.params?.style === "number" || c.params?.shape === "countdown" ? "tick" : c.params?.shape === "check" ? "soft" : "pop" })), cues = [...rj(path.join(dir, "build/cues.json"), []), ...own];   // titles and elements added by hand are beats too
  if (!cues.length) return { ok: false, error: "Nothing to put sounds on yet. Add a title or an element, or build the preview." };
  const gain = { subtle: 0.55, punchy: 0.9 }[style] ?? 0.6, minGap = style === "punchy" ? 0.08 : 0.2; const used = {}, ops = []; let last = -9, skipped = 0;
  for (const c of [...cues].sort((a, b) => a.t - b.t)) { const q = CUE_QUERY[c.kind]; if (!q || c.t - last < minGap) { skipped++; continue; } const hits = search({ q, kind: "sfx", limit: 8, root }).filter(h => h.tags.includes(q.split(" ")[0])); if (!hits.length) { skipped++; continue; } const h = hits[(used[q] = (used[q] ?? -1) + 1) % hits.length]; // rotate variants so repeats do not sound identical
    ops.push({ op: "add_clip", track: "F1", start: +Math.max(0, c.t - 0.02).toFixed(3), dur: Math.min(h.dur || 0.5, 1.5), kind: "audio", src: "lib:" + h.id, label: h.name, params: { gain: +(gain * (c.gain ?? 0.6) / 0.6).toFixed(2), cue: c.kind, auto: true } }); last = c.t; }
  return { ok: true, clear: mine(tl, "F1", by), ops, skipped, beats: cues.length, style }; }
export function planMusic(dir, { mood = "calm", gain = 0.22, by = "music-agent", root } = {}) {
  const tl = new Timeline(dir), total = tl.s.duration; if (!total) return { ok: false, error: "The timeline is empty. Build the preview or add footage first." }; const it = (loadIndex(root).items || []).find(i => i.kind === "music" && i.name === "bed-" + mood) || search({ q: mood, kind: "music", limit: 1, root })[0]; if (!it) return { ok: false, error: `no music bed "${mood}". Moods: calm, bright, tense, dark, upbeat, warm` };
  const dur = it.dur || 30, ops = []; for (let s = 0; s < total - 0.05; s += dur) ops.push({ op: "add_clip", track: "A2", start: +s.toFixed(3), dur: +Math.min(dur, total - s).toFixed(3), kind: "audio", src: "lib:" + it.id, label: it.name || it.id, params: { gain, fadeIn: s === 0 ? 1 : 0, fadeOut: s + dur >= total ? 1.5 : 0, duck: true, auto: true } });
  return { ok: true, clear: mine(tl, "A2", by), ops, mood }; }
export function planGrade(dir, { lut = "clean-commercial", strength = 0.8 } = {}) {
  const tl = new Timeline(dir), luts = (loadIndex().items || []).filter(i => i.kind === "lut").map(i => i.name), total = tl.s.duration; if (!luts.includes(lut)) return { ok: false, error: `unknown LUT "${lut}"`, available: luts }; if (!total) return { ok: false, error: "The timeline is empty. Build the preview or add footage first." };
  return { ok: true, clear: tl.s.clips.filter(c => c.track === "F2").map(c => ({ op: "remove_clip", id: c.id })), ops: [{ op: "add_clip", track: "F2", start: 0, dur: +total.toFixed(3), kind: "grade", src: "lib:lut-" + lut, label: lut, params: { lut, strength, auto: true } }], lut, strength }; }
/* footage: soft joins where the source changes, slow camera on still pictures. A choice already made on a clip is never touched. */
export function planMotion(dir, { style = "smooth" } = {}) {
  const tl = new Timeline(dir), JOIN = { smooth: ["fade"], lively: ["push", "slide-left", "zoom", "slide-up"] }[style]; if (!JOIN) return { ok: false, error: "style: smooth | lively" };
  const all = tl.s.clips.filter(c => ["V1", "V2"].includes(c.track) && !c.derived).sort((a, b) => a.start - b.start), CAM = ["in", "left", "out", "right"], ops = []; if (!all.length) return { ok: false, error: "There is no footage on the timeline" }; let joins = 0, moves = 0;
  for (const c of all) { const p = c.params || {}, set = {}, prev = all.find(o => o !== c && o.track === c.track && Math.abs(o.start + o.dur - c.start) < .05);
    if (prev && prev.src !== c.src && p.enter === undefined && Math.min(prev.dur, c.dur) >= 1.5) { set.enter = JOIN[joins++ % JOIN.length]; set.enterDur = style === "lively" ? .4 : .6; }
    if (/\.(png|jpe?g|webp)$/i.test(c.src || "") && p.move === undefined && c.dur >= 1.5) set.move = CAM[moves++ % CAM.length];
    if (Object.keys(set).length) ops.push({ op: "set_clip", id: c.id, params: set }); }
  return { ok: true, clear: [], ops, joins, moves, style }; }
async function run(dir, plan, by, pace = 0) { if (!plan.ok) return plan; const tl = new Timeline(dir); if (plan.clear.length) tl.apply(plan.clear, by); const res = pace ? [] : tl.apply(plan.ops, by); if (pace) for (const op of plan.ops) { res.push(...tl.apply([op], by)); await sleep(pace); }
  const { clear, ops, ...info } = plan; return { ...info, ok: !ops.length || res.some(r => r.ok), placed: res.filter(r => r.ok).length, rejected: res.filter(r => !r.ok).map(r => r.error).slice(0, 3), error: res.find(r => !r.ok)?.error }; }
export const autoSfx = (dir, o = {}) => run(dir, planSfx(dir, o), o.by || "sfx-agent", o.pace);
export const autoMusic = (dir, o = {}) => run(dir, planMusic(dir, o), o.by || "music-agent", o.pace);
export const autoGrade = (dir, o = {}) => run(dir, planGrade(dir, o), o.by || "grade-agent", 0);
