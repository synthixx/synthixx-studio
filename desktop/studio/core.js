// Shared state and small helpers. TL is the timeline on screen: the real one while editing, a rebuilt one during a replay.
export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const S = { P: "", TL: { tracks: [], clips: [], duration: 0, rev: 0, fps: 60 }, video: {}, script: "", assets: [], lib: [], sel: new Set(), T: 0, play: false, pps: 70, W: 1920, H: 1080, snap: true, follow: true, live: { presence: [], ghosts: [], gates: [], claims: [], says: [], plans: {}, paused: [] }, beats: [], replay: null, tab: "projects" };
const subs = {}; export const on = (k, f) => (subs[k] ||= []).push(f), emit = (k, ...a) => (subs[k] || []).forEach(f => f(...a));
export async function api(url, method = "GET", data, raw) { const r = await fetch(url, { method, body: raw || (data === undefined ? undefined : JSON.stringify(data)) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.statusText); return j; }
export const post = (u, b = {}) => api(u, "POST", b), tl = (act, b) => post(`/api/timeline/${encodeURIComponent(S.P)}/${act}`, b), purl = (x = "") => `/api/project/${encodeURIComponent(S.P)}${x}`;
let tm; export function toast(m, bad) { const t = $("#toast"); t.textContent = m; t.className = "on" + (bad ? " bad" : ""); clearTimeout(tm); tm = setTimeout(() => t.className = "", bad ? 5500 : 3000); }
/* every edit of the user goes through here: one batch = one undo step */
export async function edit(ops) { if (S.replay || !ops.length) return []; try { const r = await tl("ops", { by: "you", ops }), no = r.find(x => !x.ok); if (no) { toast(no.error[0].toUpperCase() + no.error.slice(1), true); emit("render"); } return r; } catch (e) { toast(e.message, true); emit("render"); return []; } }
const NAMED = { Director: "#ff4b3e", Script: "#ff9a5c", Motion: "#dfe5ee", Sound: "#ffc64f", Music: "#8fb0cf", Colour: "#ff8a9b", Color: "#ff8a9b", Critic: "#e8d9b5", Claude: "#ffb899", Layout: "#a8b8c9" }, PAL = ["#ff4b3e", "#dfe5ee", "#ffc64f", "#8fb0cf", "#ff8a9b", "#ff9a5c", "#e8d9b5", "#b98d7a"];
const given = new Map(), pickCol = by => { const h = [...String(by)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), used = new Set(given.values()), c = NAMED[by] || PAL.map((_, i) => PAL[(h + i) % PAL.length]).find(x => !used.has(x)) || PAL[h % PAL.length]; given.set(by, c); return c; };   // everybody at work has a colour of their own
export const col = by => by === "you" ? "#b9c4d4" : by === "engine" ? "#9da3ae" : given.get(by) || pickCol(by);
export const fmt = t => { t = Math.max(0, t); const m = Math.floor(t / 60); return String(m).padStart(2, "0") + ":" + (t - m * 60).toFixed(2).padStart(5, "0"); };
const LANE = { X1: "Titles", T1: "Captions", G1: "Scenes", F1: "Sounds", V2: "B-roll", V1: "Footage", F2: "Colour", A1: "Voice", A2: "Music" }, MORE = { V: "Layer", X: "Titles", S: "Sounds", M: "Music" };
export const laneName = t => LANE[t.id] || `${MORE[t.id[0]] || t.name} ${t.id.slice(1)}`, lanes = () => S.TL.tracks.filter(t => (!S.video.blank || !t.derived) && (!t.extra || S.TL.clips.some(c => c.track === t.id))), panelOf = id => ({ V: "media", X: "text" }[id?.[0]] || (id === "F2" ? "effects" : "audio"));
export const clip = id => S.TL.clips.find(c => c.id === id), track = id => S.TL.tracks.find(t => t.id === id), picked = () => S.TL.clips.filter(c => S.sel.has(c.id)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* reach: up to the last clip; end: the length of the film, which is cut there when video.json has a dur */
export const reach = () => Math.max(S.TL.base ?? S.TL.duration ?? 0, ...S.TL.clips.map(c => c.start + c.dur), 0), end = () => reach() && S.TL.cut || reach();
export const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>';
/* the root can be zoomed (replay camera): convert screen pixels to root pixels */
export const view = { x: 0, y: 0, z: 1 }; export const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width || r.height ? { x: (r.left - view.x) / view.z, y: (r.top - view.y) / view.z, w: r.width / view.z, h: r.height / view.z } : null; };
export function dialog(html) { const d = $("#dlg"); d.innerHTML = html; if (!d.open) d.showModal(); d.querySelectorAll("[data-close]").forEach(b => b.onclick = () => d.close()); return d; }
$("#dlg").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
