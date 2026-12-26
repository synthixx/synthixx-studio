// Runs inside every code clip (assets/*.html on the timeline) before its own scripts, in the preview and in the export. The film owns the clock:
//   window.seek(t, vars, dur)   the page draws second t. Best: everything depends on t only, so jumping works.
//   no seek function            CSS animations, WAAPI, requestAnimationFrame, timers, Date.now and performance.now all follow the film. A jump back starts the page again.
//   window.ready                a promise to wait for (models, textures) before the first picture
//   window.exporting            true while the finished video is drawn, false in the preview: the place for slow quality like motion blur
// Math.random gives the same numbers every time, so every frame of the export fits the one before.
(() => {
  const raf = requestAnimationFrame.bind(window), post = m => parent.postMessage(m, "*"), later = setTimeout.bind(window), seen = new Set(); let now = 0, last = -1, n = 0, frames = [], timers = [], used = false, s = 7;
  Math.random = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const D = Date, T0 = 1.7e12; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(T0 + now); } static now() { return T0 + now; } }; performance.now = () => now; window.vars = {};
  window.requestAnimationFrame = f => { used = true; frames.push([++n, f]); return n; }; window.cancelAnimationFrame = i => { frames = frames.filter(x => x[0] !== i); };
  const timer = (f, ms, a, every) => { if (!(ms > 20) && !every) return later(f, 0, ...a); used = true; timers.push({ i: -++n, at: now + ms, f: () => f(...a), every: every && Math.max(1, ms) }); return -n; }, stop = (real => i => { if (i < 0) timers = timers.filter(x => x.i !== i); else real(i); })(clearTimeout.bind(window));
  window.setTimeout = (f, ms, ...a) => timer(f, ms, a); window.setInterval = (f, ms, ...a) => timer(f, ms || 16, a, true); window.clearTimeout = window.clearInterval = stop;
  const fail = m => post({ sx: "error", text: String(m).slice(0, 300) }), safe = f => { try { return f(); } catch (e) { fail(e.message); } }; addEventListener("error", e => fail(`${e.message || "cannot load " + (e.target?.src || e.target?.href)}${e.lineno ? ` (line ${e.lineno})` : ""}`), true); addEventListener("unhandledrejection", e => fail(e.reason?.message || e.reason));
  const step = t => { now = t * 1000; for (const x of timers.filter(x => x.at <= now)) { if (x.every) x.at += x.every; else timers = timers.filter(y => y !== x); safe(x.f); } const run = frames; frames = []; for (const [, f] of run) safe(() => f(now)); };
  async function go(t, vars, dur) { window.vars = vars; if (typeof window.seek === "function") { now = t * 1000; try { await window.seek(t, vars, dur); } catch (e) { fail(e.message); } } else if (used) { if (t < last - .001) { location.reload(); return new Promise(() => {}); } for (let i = last < 0 ? 0 : Math.floor(last * 60 + 1e-4) + 1; i / 60 < t - 1e-4; i++) step(i / 60); step(t); } now = t * 1000; last = t;
    for (const a of document.getAnimations()) seen.add(a); for (const a of seen) safe(() => { a.pause(); a.currentTime = t * 1000; }); }
  let busy = false, next = null; async function pump() { if (busy) return; busy = true; while (next) { const m = next; next = null; await go(m.t, m.vars || {}, m.dur); await new Promise(r => raf(() => raf(r))); post({ sx: "at", n: m.n }); } busy = false; }
  addEventListener("message", e => { if (e.source === parent && e.data?.sx === "t") { next = e.data; pump(); } });
  addEventListener("load", async () => { try { await document.fonts.ready; await window.ready; } catch (e) { fail(e.message); } post({ sx: "ready" }); });
})();
