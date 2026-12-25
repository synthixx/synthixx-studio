// The built-in crew: rule-based assistants (no AI model, no key) that do the routine pass of an edit in parallel, with visible cursors.
// They place real, undoable edits with the same planners as the one-click tools; the Critic reads the real gate results.
import { planSfx, planMusic, planGrade, planMotion } from "../cinema/lib/autoedit.mjs"; import { computeGates } from "../cinema/lib/gates.mjs"; import { ENTERS, CAMERA } from "../cinema/lib/overlay.js"; import { Timeline } from "../cinema/lib/timeline.mjs";
const wait = ms => new Promise(r => setTimeout(r, ms));
export const ROLE = { Director: "leads", Motion: "joins and camera", Sound: "sound effects", Music: "music", Colour: "grade", Critic: "quality" };
export async function runCrew({ project, dir, live, opts = {}, stopped }) {
  const total = new Timeline(dir).s.duration; if (!total) throw new Error("The timeline is empty. Build the preview or add footage first.");
  const P = { Motion: planMotion(dir), Sound: planSfx(dir, { style: opts.style || "subtle", by: "Sound" }), Music: planMusic(dir, { mood: opts.mood || "calm", by: "Music" }), Colour: planGrade(dir, { lut: opts.lut || "clean-commercial" }) };
  for (const by of Object.keys(ROLE)) live.presence(project, by, { role: ROLE[by], target: by === "Critic" ? "gates" : by === "Director" ? "monitor" : "panel:" + ({ Colour: "effects", Motion: "transitions" }[by] || "audio"), note: "ready", progress: 0 });
  live.plan(project, "Director", ["Read the timing", "Motion, sound, music and colour together", "Check the gates"]);
  await live.act(project, "Director", [{ target: "beats", ms: 900, note: `${P.Sound.beats || 0} beats, ${total.toFixed(1)} s` }]); live.tick(project, "Director", 0);
  live.say(project, "Director", P.Sound.ok ? "Sound, hit the beats. Music and Colour, go together." : "There are no beats yet, so only music and colour this time."); await wait(700);
  const place = async (by, plan, tab, pace) => { if (!plan.ok) return live.say(project, by, plan.error); if (!plan.ops.length) return live.say(project, by, "Nothing to place here"); if (plan.clear.length) live.ops(project, by, plan.clear);
    await live.act(project, by, [{ target: "panel:" + tab, ms: 500, note: "opening the library" }]); let ok = 0, seen = new Set();
    for (const [i, op] of plan.ops.entries()) { if (stopped()) return; const drag = { id: op.src.slice(4), label: op.label }, first = !seen.has(op.src); seen.add(op.src);
      const r = await live.act(project, by, [...(first || pace > 260 ? [{ target: op.src, ms: pace, note: "picking " + op.label }] : []), { target: `lane:${op.track}@${op.start}`, ms: pace, drag, note: `placing ${op.label}`, ops: [op], progress: (i + 1) / plan.ops.length }]); if (r.some(x => x?.ok)) ok++; }
    live.say(project, by, by === "Sound" ? `${ok} sounds on ${plan.beats} beats` : by === "Music" ? `${plan.mood} bed, quiet under the voice` : `${plan.lut} at ${Math.round(plan.strength * 100)}%`); };
  const motion = async () => { if (!P.Motion.ops?.length) return live.say(project, "Motion", P.Motion.ok ? "The footage already moves well" : "No footage here, the scenes move on their own");
    for (const [i, op] of P.Motion.ops.entries()) { if (stopped()) return; const e = op.params.enter, m = op.params.move; await live.act(project, "Motion", [...(e ? [{ target: "panel:transitions", ms: 350, note: ENTERS[e] }] : []), { target: "clip:" + op.id, ms: 600, note: [e && ENTERS[e], m && CAMERA[m]].filter(Boolean).join(", "), ops: [op], progress: (i + 1) / P.Motion.ops.length }]); }
    live.say(project, "Motion", `${P.Motion.joins} soft joins, camera on ${P.Motion.moves} pictures`); };
  const pace = Math.max(110, Math.min(420, 14000 / Math.max(1, (P.Sound.ops || []).length * 2)));
  await Promise.all([motion(), place("Sound", P.Sound, "audio", pace), wait(500).then(() => place("Music", P.Music, "audio", 800)), wait(900).then(() => place("Colour", P.Colour, "effects", 900))]); live.tick(project, "Director", 1); if (stopped()) return;
  const gates = computeGates(dir), bad = gates.filter(g => !g.ok); await live.act(project, "Critic", [{ target: "gates", ms: 700, note: "checking every scene" }, ...bad.slice(0, 5).map(g => ({ target: "gate@" + g.t0, ms: 600, note: g.name + ": " + g.note })), { target: "gates", ms: 500, note: "done", progress: 1 }]);
  live.say(project, "Critic", !gates.length ? "No scenes to check in this project" : bad.length ? `${gates.length - bad.length} checks pass, ${bad.length} fail: ${bad[0].name} at ${bad[0].t0.toFixed(1)} s` : `All ${gates.length} checks pass`); live.tick(project, "Director", 2);
  live.presence(project, "Director", { target: "export", ms: 800, note: "ready for you", progress: 1 }); live.say(project, "Director", "Done. Change anything you like, then press Export."); }
