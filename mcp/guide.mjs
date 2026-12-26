// The manual an AI reads before it edits. Everything that can change (styles, looks, ranges) comes from the code, so it cannot go stale.
import { TITLE_STYLES, TITLE_MOVES, SHAPES, ENTERS, CAMERA, BLENDS, EASES } from "../cinema/lib/overlay.js"; import { paramGuide, luts } from "../cinema/lib/params.mjs"; import { TRACKS } from "../cinema/lib/timeline.mjs";
const names = o => Object.entries(o).map(([k, v]) => v.toLowerCase() === k ? k : `${k} (${v.toLowerCase()})`).join(", ");
const PARTS = {
  workflow: () => `HOW TO EDIT
You are the director. The user says what they want; how it looks, moves, sounds and is cut is your decision, and nothing here is a limit:
presets are shortcuts, ranges are the usual values. What no preset does you make with keyframes, css, layers (topic motion) or your own code (topic code).
They watch every step live, so work in small sensible calls, not one giant one.
Footage: 1. add_media (or read_project for files that are there)  2. watch_footage on each file: frames, words with times, pauses, shot changes
  3. timeline_get, then place the good parts on V1 with timeline_ops (params.in = where the part starts in the file)  4. auto_edit tighten cuts the pauses
  5. titles on X1, b-roll on V2, joins (params.enter), camera (params.move)  6. auto_edit captions  7. auto_edit music, sfx  8. grade: a look, then your own correction
  9. look, fix what is wrong, look again  10. gates, then say what you did. The user presses Export.
Script film: create_project (script), write_storyboard, wait for the user's approval, dry_run, then steps 5 to 10.
LOOK after every round. The numbers under the picture help: black or white above 5% means crushed or blown out; rgb far apart on something grey is a colour cast.
Judge it as an editor: is the text readable and inside the frame, does anything cover a face or another text, does the first second hook, does a cut land on a word or a beat, is the music under the voice.
Seconds are floats. A V lane and F2 hold one clip at a time; use V3, V4 and so on for more at once. X, F, S, A and M lanes may overlap. Higher layers cover lower ones.
The grade on F2 covers scenes and all V layers, never X layers.
Give a clip your own id in add_clip (a letter, then letters, digits, _ or -, at most 40) and you find it again later; a name that is taken is refused.
timeline_get marks clips a person changed by hand with "touched": true, and its touched list also has the ones they removed: leave those alone when you update your own.
A blank project may say in video.json how it is exported: "fps" 24 to 60 (usual 60), "lufs" -30 to -8 (usual -16), "dur" the exact length in seconds, whatever sticks out behind it is cut.
Results come back per op. "warn" means the edit happened but a parameter does nothing: fix it. undo takes your last call back.
Real products, logos and people come from real files, never drawn lookalikes. auto_edit sfx puts sounds on things that happen on screen and uses no whooshes; for anything else choose the sounds yourself.`,
  tracks: () => "TRACKS\n" + TRACKS.map(t => `  ${t.id}: ${t.name.toLowerCase()}, ${t.derived ? "made by the engine, read-only" : "takes " + t.kind}`).join("\n") + `
  more layers appear when you use their name: V3, V4 ... above V2; X2, X3 ... above X1; S1, S2 ... sounds; M1, M2 ... music (quiet under a voice)`,
  motion: () => `MOTION: KEYFRAMES, LAYERS, CSS
params.keys moves any number, #colour or text of any clip: {"x":[[0,0.2],[1.2,0.7,"out"]],"scale":[[0,1],[3,1.3,"linear"]]}
Each key is [second from the start of the clip, value, easing on the way there]. easings: ${Object.keys(EASES).join(", ")}, or a cubic bezier [x1,y1,x2,y2]. set_clip with keys changes only the names you send; null removes one.
A name the clip does not know becomes a CSS variable, so css can move too: {"css":"filter:blur(calc(var(--b)*1px))","keys":{"b":[[0,24],[0.6,0,"out"]]}}
css takes any property: filter, clip-path, mask-image, border-radius, box-shadow, perspective with rotate3d, mix of gradients. 100% is the frame for footage, the text for titles.
blend (footage, pictures, code on V layers): ${Object.keys(BLENDS).join(", ")}. Light leaks and particles on black: screen. Paper and grain: multiply or overlay.
speed: 0 freezes, a minus runs backwards from in, keys.speed is a ramp: {"speed":[[0,1],[0.8,1],[1.1,6,"in"],[1.6,1,"out"]]} (a ramp has no sound of its own).
A transition of your own: overlap two clips on different V layers and keyframe the upper one. Picture in picture, split screens, parallax: one layer each.`,
  code: () => `CODE CLIPS (write_code, then kind "code" on a V or X track)
A page of 1920x1080 (or 1080x1920, 1080x1080) CSS pixels with a transparent background, drawn frame by frame in the export exactly as in the preview.
  window.seek = (t, vars, dur) => { ... }   draw second t of the clip. Best way: everything depends on t only, so jumping is exact.
  Without seek the film drives the clock: CSS animations, WAAPI, requestAnimationFrame, timers, gsap, Date.now and Math.random (the same numbers every time).
  window.exporting   true while the finished video is drawn, false in the preview and in look: put slow quality like motion blur behind it.
  window.ready = promise   when something must load first (not a timer: timers follow the film). params.vars are your own values: seek gets them, the user can change them in the inspector. Keyframed names arrive in vars too.
gsap is there when the page uses it: const tl = gsap.timeline({paused:true}); window.seek = t => tl.seek(t). Other libraries: a https script tag, or add_media the file and load it by name.
Pictures, fonts, json and modules (import "./film.mjs", also from folders) load by name (the page lives in assets/). Saving assets/<name>.html, .js or .mjs is shown being typed; folders are for library code and stay quiet.
The export keeps finished clips and draws them again when the clip, a page, script, picture or data file changes, not when a sound does: keep lists of sounds out of assets/. No sound and no <video>: footage goes on a V track under or over the code.
Behind the grade: a V layer. Above everything: an X layer. A code clip takes every footage parameter below as well.
Look at 6 or more close moments after writing it; errors of the page come back from look.
params:\n${paramGuide("code")}`,
  titles: () => `TITLES (track X1, kind "title")\nstyles: ${names(TITLE_STYLES)}\nmoves: ${names(TITLE_MOVES)}\nparams:\n${paramGuide("title")}`,
  elements: () => `ELEMENTS (track X1, kind "title", params.shape)\nshapes: ${names(SHAPES)}\nparams:\n${paramGuide("shape")}`,
  footage: () => `FOOTAGE AND PICTURES (tracks V1, V2, kind "video" or "image"; V3 and up are more layers)\nenter: ${names(ENTERS)}\nmove: ${names(CAMERA)}\nparams:\n${paramGuide("footage")}`,
  colour: () => `COLOUR (track F2, kind "grade")\nlooks: ${luts().join(", ")}\nparams:\n${paramGuide("grade")}\nMethod: exposure, then contrast, then temp and tint until greys are grey, then saturation, then wheels (small: .05 to .25), the look last at strength .4 to .8.\nOne clip over the whole film is normal; cut it (split_clip) to grade scenes differently.`,
  sound: () => `SOUND (tracks F1 effects, A2 music, kind "audio", src "lib:<id>" from library_search or "assets/<file>"; more lanes S1.. and M1..)\nparams:\n${paramGuide("audio")}\nMusic under a voice: gain .12 to .3, fadeIn .5, fadeOut 1.5. Effects only on things that happen on screen: gain .3 to .7. Lane level: set_track volume.\nmoods for auto_edit music: calm, bright, tense, dark, upbeat, warm`,
  examples: () => `EXAMPLES (ops for timeline_ops)
{"op":"add_clip","track":"V1","kind":"video","src":"assets/talk.mp4","start":0,"dur":6.2,"label":"intro","params":{"in":3.4,"gain":1}}
{"op":"add_clip","track":"X1","kind":"title","start":0.3,"dur":2.8,"params":{"text":"Three things\\nnobody tells you","style":"title","move":"words","y":0.4}}
{"op":"add_clip","track":"X1","kind":"title","start":4,"dur":1.5,"params":{"shape":"curve","x":0.62,"y":0.4,"size":24,"color":"#ffd84d"}}
{"op":"add_clip","track":"F2","kind":"grade","start":0,"dur":30,"params":{"lut":"teal-orange","strength":0.5,"exposure":0.15,"contrast":0.1,"shadows":[-0.1,-0.08,0]}}
{"op":"add_clip","track":"X1","kind":"title","start":2,"dur":3,"params":{"text":"12 HOURS","size":16,"inDur":0,"keys":{"y":[[0,1.1],[0.5,0.5,"back"]],"blur":[[0,18],[0.5,0]]},"css":"filter:blur(calc(var(--blur)*1px));letter-spacing:.06em"}}
{"op":"add_clip","track":"V3","kind":"image","src":"assets/product.png","start":5,"dur":4,"params":{"fit":"contain","keys":{"scale":[[0,0.2],[0.7,0.62,"back"],[4,0.7,"linear"]],"rotate":[[0,-14],[0.7,0,"out"]]},"css":"filter:drop-shadow(0 30px 60px #000a)"}}
{"op":"add_clip","track":"V4","kind":"code","src":"assets/orbit.html","start":5,"dur":4,"params":{"blend":"screen","vars":{"count":40,"color":"#e01f26"}}}
{"op":"split_clip","id":"v3","at":7.25}   {"op":"set_clip","id":"v3","params":{"enter":"fade","move":"in"}}   {"op":"set_track","id":"A2","volume":0.6}` };
export const TOPICS = Object.keys(PARTS), guide = topic => PARTS[topic] ? PARTS[topic]() : TOPICS.map(k => PARTS[k]()).join("\n\n");
