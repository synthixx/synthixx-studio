// Deterministic "macro" edits. They use the same validated timeline ops as humans/agents, so every step is visible live and undoable.
// A small model only has to choose a style; no creative skill is needed to get a clean result.
import fs from "node:fs"; import path from "node:path";
import { Timeline } from "./timeline.mjs"; import { search, loadIndex } from "./library.mjs"; import { heard } from "./listen.mjs"; import { steady } from "./overlay.js";
const rj = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
/* UI sounds only: scene changes stay silent (no whoosh, no swipe) */
const CUE_QUERY = { hit: "impact", tick: "counter tick", click: "ui click", pop: "pop", soft: "chime", fail: "glitch" };
const mine = (tl, track, by) => tl.s.clips.filter(c => c.track === track && !c.derived && (c.params?.auto || /-agent$/.test(c.by))).map(c => ({ op: "remove_clip", id: c.id }));   // a second run replaces the first instead of doubling it
export function planSfx(dir, { style = "subtle", by = "sfx-agent", root } = {}) {
  const tl = new Timeline(dir), own = tl.s.clips.filter(c => c.track === "X1" && !c.derived && c.params?.style !== "caption").map(c => ({ t: c.start + .06, kind: c.params?.style === "number" || c.params?.shape === "countdown" ? "tick" : c.params?.shape === "check" ? "soft" : "pop" })), cues = [...rj(path.join(dir, "build/cues.json"), []), ...own];   // titles and elements added by hand are beats too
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
  const all = tl.s.clips.filter(c => /^V/.test(c.track) && !c.derived).sort((a, b) => a.start - b.start), CAM = ["in", "left", "out", "right"], ops = []; if (!all.length) return { ok: false, error: "There is no footage on the timeline" }; let joins = 0, moves = 0;
  for (const c of all) { const p = c.params || {}, set = {}, prev = all.find(o => o !== c && o.track === c.track && Math.abs(o.start + o.dur - c.start) < .05);
    if (prev && prev.src !== c.src && p.enter === undefined && Math.min(prev.dur, c.dur) >= 1.5) { set.enter = JOIN[joins++ % JOIN.length]; set.enterDur = style === "lively" ? .4 : .6; }
    if (/\.(png|jpe?g|webp)$/i.test(c.src || "") && p.move === undefined && c.dur >= 1.5) set.move = CAM[moves++ % CAM.length];
    if (Object.keys(set).length) ops.push({ op: "set_clip", id: c.id, params: set }); }
  return { ok: true, clear: [], ops, joins, moves, style }; }
/* the footage that talks: one layer, the lowest that has a voice. Clips without a sound of their own (a ramp, a freeze, backwards) do not count */
const talking = (tl, dir) => { const all = tl.s.clips.filter(c => /^V/.test(c.track) && c.kind === "video" && !c.derived && !/^lib:/.test(c.src) && steady(c) && (+(c.params?.speed ?? 1)) > 0).map(c => ({ c, h: heard(dir, c.src), in: c.params?.in || 0, speed: +(c.params?.speed ?? 1) })).filter(x => x.h?.sound), low = all.map(x => x.c.track).sort()[0]; return all.filter(x => x.c.track === low).sort((a, b) => a.c.start - b.c.start); };
export const needsListening = dir => [...new Set(new Timeline(dir).s.clips.filter(c => /^V/.test(c.track) && c.kind === "video" && !c.derived && !/^lib:|\.(png|jpe?g|webp)$/i.test(c.src)).map(c => c.src))];
/* cut the pauses out of talking footage and close the gaps; titles, sounds and b-roll move with the words they belong to */
export function planTighten(dir, { gap = .5, pad = .12 } = {}) {
  gap = Math.max(.25, Math.min(5, +gap || .5)); const tl = new Timeline(dir), ops = [], gone = [], end = []; let k = 0; const id = () => `vt${tl.s.rev}_${++k}`, all = talking(tl, dir); if (!all.length) return { ok: false, error: "There is no footage with sound on the timeline" }; const start = new Map(tl.s.clips.map(c => [c.id, c.start]));
  for (const { c, h, in: from, speed } of all) { const stop = c.start + c.dur, at = s => c.start + (s - from) / speed, cuts = h.silences.filter(([a, b]) => b - a >= gap).map(([a, b]) => [Math.max(c.start, a <= .01 ? c.start : at(a + pad)), Math.min(stop, b >= h.seconds - .05 ? stop : at(b - pad))]).filter(([a, b]) => b - a > .15); let cur = c.id, s0 = c.start;
    for (const [a, b] of cuts) { if (a - s0 > .06) { const r = id(); ops.push({ op: "split_clip", id: cur, at: r3(a), newId: r }); start.set(r, a); cur = r; } gone.push([a, b]); if (stop - b > .06) { const r = id(); ops.push({ op: "split_clip", id: cur, at: r3(b), newId: r }); ops.push({ op: "remove_clip", id: cur }); start.delete(cur); start.set(r, b); cur = r; s0 = b; } else { ops.push({ op: "remove_clip", id: cur }); start.delete(cur); break; } } }
  if (!gone.length) return { ok: true, clear: [], ops: [], cuts: 0, saved: 0 }; const before = t => gone.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0), saved = before(1e9), total = tl.s.duration;
  const lane = new Map(tl.s.clips.map(c => [c.id, c.track])); for (const [i, s] of [...start].sort((x, y) => x[1] - y[1])) { const c = tl.get(i), t = lane.get(i) || "V1"; if (c?.derived || t === "F2" || BED.test(t)) continue; const d = before(s); if (d > .001) ops.push({ op: "move_clip", id: i, start: r3(s - d) }); }
  for (const c of tl.s.clips) if ((c.track === "F2" || BED.test(c.track)) && c.start + c.dur > total - saved) { const dur = r3(total - saved - c.start); ops.push(dur > .1 ? { op: "trim_clip", id: c.id, dur } : { op: "remove_clip", id: c.id }); }
  return { ok: true, clear: [], ops, cuts: gone.length, saved: +saved.toFixed(2), seconds: +(total - saved).toFixed(2) }; }
/* captions from the words that are really said, a few at a time; the spoken word lights up */
export function planCaptions(dir, { words = 4 } = {}) {
  const tl = new Timeline(dir), all = talking(tl, dir), said = []; if (!all.length) return { ok: false, error: "There is no footage with sound on the timeline" }; const spec = rj(path.join(dir, "video.json"), {}), tall = spec.format === "9:16"; words = Math.max(1, Math.min(8, Math.round(+words) || 4));
  const once = new Map();   /* a word on a cut belongs to the side where most of it is */
  for (const { c, h, in: from, speed } of all) (h.segments || []).flatMap(s => s.words || []).forEach(([w, a, b], i) => { const t0 = Math.max(c.start, c.start + (a - from) / speed), t1 = Math.min(c.start + c.dur, c.start + (b - from) / speed), k = c.src + i, was = once.get(k); if (t1 - t0 < .03) return; const near = was && was.end >= c.start - .05; if (near) { if (was.len >= t1 - t0) return; said.splice(said.indexOf(was.x), 1); } const x = [w, t0, t1]; said.push(x); once.set(k, { x, len: t1 - t0, end: c.start + c.dur }); });
  if (!said.length) return { ok: false, error: all[0].h.note || "Nobody speaks in this footage" }; const groups = []; let g = []; for (const w of said) { const p = g.at(-1); if (p && (g.length >= words || w[1] - p[2] > .45 || /[.!?\u06d4\u061f]$/.test(p[0]) || g.map(x => x[0]).join(" ").length > 26)) { groups.push(g); g = []; } g.push(w); } groups.push(g);
  const ops = groups.map((x, i) => { const start = x[0][1], next = groups[i + 1]?.[0][1] ?? 1e9, stop = Math.min(next, x.at(-1)[2] + .25), dur = Math.max(.08, stop - start); return { op: "add_clip", track: "X1", start: r3(start), dur: r3(dur), kind: "title", label: x.map(w => w[0]).join(" "), params: { text: x.map(w => w[0]).join(" "), style: "caption", ...(tall ? { y: .72, size: 7 } : {}), words: x.map(([w, a, b]) => [w, r3(a - start), r3(b - start)]), auto: true } }; });
  return { ok: true, clear: tl.s.clips.filter(c => c.track === "X1" && c.params?.auto && c.params.style === "caption").map(c => ({ op: "remove_clip", id: c.id })), ops, captions: ops.length, language: all[0].h.language }; }
const BED = /^(A2|M\d+)$/, r3 = v => +v.toFixed(3);
async function run(dir, plan, by, pace = 0) { if (!plan.ok) return plan; const tl = new Timeline(dir); if (plan.clear.length) tl.apply(plan.clear, by); const res = pace ? [] : tl.apply(plan.ops, by); if (pace) for (const op of plan.ops) { res.push(...tl.apply([op], by)); await sleep(pace); }
  const { clear, ops, ...info } = plan; return { ...info, ok: !ops.length || res.some(r => r.ok), placed: res.filter(r => r.ok).length, rejected: res.filter(r => !r.ok).map(r => r.error).slice(0, 3), error: res.find(r => !r.ok)?.error }; }
export const autoSfx = (dir, o = {}) => run(dir, planSfx(dir, o), o.by || "sfx-agent", o.pace);
export const autoMusic = (dir, o = {}) => run(dir, planMusic(dir, o), o.by || "music-agent", o.pace);
export const autoGrade = (dir, o = {}) => run(dir, planGrade(dir, o), o.by || "grade-agent", 0);
