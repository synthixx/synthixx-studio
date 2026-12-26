// The session recorder: everything that happens in a project, live and for replay.
//   ops.jsonl      every timeline edit (written by timeline.mjs)
//   session.jsonl  everything else: cursor moves, speech, plans, files being written, jobs
// It also watches the project files, so an AI that writes script.txt, pieces/*.js or assets/film.mjs directly (no MCP call) is visible too. Folders inside assets are library code and stay quiet.
import fs from "node:fs"; import path from "node:path"; import { readLog } from "../cinema/lib/timeline.mjs";
const CODE = /^(pieces\/[^/]+\.js|assets\/(?!.*\.min\.)[^/]+\.(html?|m?js))$/i, TEXT = f => /^(script\.txt|storyboard\.md|video\.json)$/.test(f) || CODE.test(f), MAX_TEXT = 24000, MAX_FILE = 24 * 1024 * 1024;   // shortcut: a session file stops growing at 24 MB, rotate it if anyone ever gets there
export const KIND = { "script.txt": "script", "storyboard.md": "storyboard", "video.json": "scenes", "build/index.html": "preview", "work/voice.wav": "voice" };
export function makeSession({ PROJECTS, pdir }) {
  const mem = new Map(), P = p => mem.get(p) || mem.set(p, { feed: [], seq: 0, files: null, expect: new Map(), last: null }).get(p);
  let latest = null;   // { project, at, by }: where an AI last did something
  const record = (project, ev, { memoryOnly = false } = {}) => { const s = P(project), e = { seq: ++s.seq, t: Date.now(), ...ev }; s.feed.push(e); if (s.feed.length > 500) s.feed = s.feed.slice(-400);
    if (!memoryOnly) { const f = path.join(pdir(project), "session.jsonl"); try { if (!fs.existsSync(f) || fs.statSync(f).size < MAX_FILE) { const { seq, ...o } = e; fs.appendFileSync(f, JSON.stringify(o) + "\n"); } } catch { /* a recording problem must never stop an edit */ } }
    if (e.by && !["you", "engine"].includes(e.by)) { latest = { project, at: e.t, by: e.by }; s.last = { by: e.by, at: e.t }; } return e; };
  const since = (project, seq) => P(project).feed.filter(e => e.seq > seq);
  /* whoever writes a file through the Studio says so first; other writes are credited to the agent that was active last, else to "AI" */
  const expect = (project, name, by) => P(project).expect.set(name, { by, until: Date.now() + 5000 });
  const author = (project, name) => { const s = P(project), x = s.expect.get(name); s.expect.delete(name); if (x && x.until > Date.now()) return x.by; const l = s.last; return l && Date.now() - l.at < 120000 ? l.by : "AI"; };
  const list = dir => { const out = {}, st = f => { try { return fs.statSync(path.join(dir, f)); } catch { return null; } }; for (const f of ["script.txt", "storyboard.md", "video.json", "build/index.html", "work/voice.wav"]) { const x = st(f); if (x) out[f] = x.mtimeMs + ":" + x.size; }
    for (const [d, ok] of [["pieces", /\.js$/], ["assets", /./], [".", /\.mp4$/]]) { let es = []; try { es = fs.readdirSync(path.join(dir, d)); } catch { continue; } for (const e of es) if (ok.test(e) && !e.endsWith(".part")) { const n = d === "." ? e : d + "/" + e, x = st(n); if (x?.isFile()) out[n] = x.mtimeMs + ":" + x.size; } } return out; };
  const doing = { script: "writing the script", storyboard: "writing the storyboard", scenes: "building the scenes", preview: "building the live preview", voice: "recorded the narration", asset: "brought in", piece: "coding", video: "finished" };
  let onFile = () => {}, started = false;
  const scan = () => { let names = []; try { names = fs.readdirSync(PROJECTS, { withFileTypes: true }).filter(e => e.isDirectory() && !/^[_.]/.test(e.name)).map(e => e.name); } catch { return; }
    for (const n of names) { const s = P(n), dir = path.join(PROJECTS, n), now = list(dir); if (!s.files) { s.files = started ? {} : now; s.seen = now; if (!started) continue; }
      const seen = s.seen, old = s.files; s.seen = now;
      for (const f of Object.keys(now)) if (now[f] !== old[f] && now[f] === seen[f]) { old[f] = now[f]; const kind = KIND[f] || (CODE.test(f) ? "piece" : f.startsWith("assets/") ? "asset" : "video"), by = kind === "preview" || kind === "voice" || kind === "video" ? "engine" : author(n, f), ev = { k: "file", by, kind, name: f, note: doing[kind] + (["piece", "asset", "video"].includes(kind) ? " " + path.basename(f) : "") };
        if (TEXT(f)) { try { ev.text = fs.readFileSync(path.join(dir, f), "utf8").slice(0, MAX_TEXT); } catch { continue; } } record(n, ev); onFile(n, ev); } } started = true; };
  scan(); const timer = setInterval(scan, 700); timer.unref?.();
  /* one ordered list for the replay */
  const replay = project => { const dir = pdir(project), f = path.join(dir, "session.jsonl"), side = fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").flatMap(l => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } }) : [];
    const ops = readLog(dir).map(e => ({ k: "op", t: e.t, by: e.by, op: e.op, clip: e.clip, also: e.also, gone: e.gone, track: e.track, undoes: e.undoes, redoes: e.redoes })); return [...side, ...ops].sort((a, b) => a.t - b.t); };
  return { record, since, expect, replay, latest: () => latest, feedSeq: p => P(p).seq, onFile: f => { onFile = f; }, close: () => clearInterval(timer) }; }
