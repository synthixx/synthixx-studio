// The manual an AI reads before it edits. Everything that can change (styles, looks, ranges) comes from the code, so it cannot go stale.
import { TITLE_STYLES, TITLE_MOVES, SHAPES, ENTERS, CAMERA } from "../cinema/lib/overlay.js"; import { paramGuide, luts } from "../cinema/lib/params.mjs"; import { TRACKS } from "../cinema/lib/timeline.mjs";
const names = o => Object.entries(o).map(([k, v]) => v.toLowerCase() === k ? k : `${k} (${v.toLowerCase()})`).join(", ");
const PARTS = {
  workflow: () => `HOW TO EDIT
The user says what they want, you do the edit. They watch every step live, so work in small sensible calls, not one giant one.
Footage: 1. add_media (or read_project for files that are there)  2. watch_footage on each file: frames, words with times, pauses, shot changes
  3. timeline_get, then place the good parts on V1 with timeline_ops (params.in = where the part starts in the file)  4. auto_edit tighten cuts the pauses
  5. titles on X1, b-roll on V2, joins (params.enter), camera (params.move)  6. auto_edit captions  7. auto_edit music, sfx  8. grade: a look, then your own correction
  9. look, fix what is wrong, look again  10. gates, then say what you did. The user presses Export.
Script film: create_project (script), write_storyboard, wait for the user's approval, dry_run, then steps 5 to 10.
LOOK after every round. The numbers under the picture help: black or white above 5% means crushed or blown out; rgb far apart on something grey is a colour cast.
Judge it as an editor: is the text readable and inside the frame, does anything cover a face or another text, does the first second hook, does a cut land on a word or a beat, is the music under the voice.
Seconds are floats. V1, V2 and F2 hold one clip at a time per lane; X1, F1 and A2 may overlap. V2 covers V1. The grade on F2 covers scenes and footage, never titles.
Results come back per op. "warn" means the edit happened but a parameter does nothing: fix it. undo takes your last call back.
Real products, logos and people come from real files, never drawn lookalikes. No whoosh sounds.`,
  tracks: () => "TRACKS\n" + TRACKS.map(t => `  ${t.id}: ${t.name.toLowerCase()}, ${t.derived ? "made by the engine, read-only" : "takes " + t.kind}`).join("\n"),
  titles: () => `TITLES (track X1, kind "title")\nstyles: ${names(TITLE_STYLES)}\nmoves: ${names(TITLE_MOVES)}\nparams:\n${paramGuide("title")}`,
  elements: () => `ELEMENTS (track X1, kind "title", params.shape)\nshapes: ${names(SHAPES)}\nparams:\n${paramGuide("shape")}`,
  footage: () => `FOOTAGE AND PICTURES (tracks V1, V2, kind "video" or "image")\nenter: ${names(ENTERS)}\nmove: ${names(CAMERA)}\nparams:\n${paramGuide("footage")}`,
  colour: () => `COLOUR (track F2, kind "grade")\nlooks: ${luts().join(", ")}\nparams:\n${paramGuide("grade")}\nMethod: exposure, then contrast, then temp and tint until greys are grey, then saturation, then wheels (small: .05 to .25), the look last at strength .4 to .8.\nOne clip over the whole film is normal; cut it (split_clip) to grade scenes differently.`,
  sound: () => `SOUND (tracks F1 effects, A2 music, kind "audio", src "lib:<id>" from library_search or "assets/<file>")\nparams:\n${paramGuide("audio")}\nMusic under a voice: gain .12 to .3, fadeIn .5, fadeOut 1.5. Effects only on things that happen on screen: gain .3 to .7. Lane level: set_track volume.\nmoods for auto_edit music: calm, bright, tense, dark, upbeat, warm`,
  examples: () => `EXAMPLES (ops for timeline_ops)
{"op":"add_clip","track":"V1","kind":"video","src":"assets/talk.mp4","start":0,"dur":6.2,"label":"intro","params":{"in":3.4,"gain":1}}
{"op":"add_clip","track":"X1","kind":"title","start":0.3,"dur":2.8,"params":{"text":"Three things\\nnobody tells you","style":"title","move":"words","y":0.4}}
{"op":"add_clip","track":"X1","kind":"title","start":4,"dur":1.5,"params":{"shape":"curve","x":0.62,"y":0.4,"size":24,"color":"#ffd84d"}}
{"op":"add_clip","track":"F2","kind":"grade","start":0,"dur":30,"params":{"lut":"teal-orange","strength":0.5,"exposure":0.15,"contrast":0.1,"shadows":[-0.1,-0.08,0]}}
{"op":"split_clip","id":"v3","at":7.25}   {"op":"set_clip","id":"v3","params":{"enter":"fade","move":"in"}}   {"op":"set_track","id":"A2","volume":0.6}` };
export const TOPICS = Object.keys(PARTS), guide = topic => PARTS[topic] ? PARTS[topic]() : TOPICS.map(k => PARTS[k]()).join("\n\n");
