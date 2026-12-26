# Synthixx agent card (read this, not the source)
Goal: make a video by writing `script.txt` + `video.json` in a project dir. Never read engine source; ask the CLI.

## Commands (all print JSON)
- `node cinema/cli.mjs templates` -> ready templates and their variables
- `node cinema/cli.mjs new <dir> --template <id> --var key=value ...` -> project from a template (fastest path)
- `node cinema/cli.mjs catalog` -> compact recipe list; `catalog <recipe>` -> its params, anchors, sample
- `node cinema/cli.mjs check <dir>` -> {ok, seconds, scenes, warnings, errors}. Run after EVERY edit; fix errors before rendering
- `node cinema/cli.mjs render <dir> [--draft]` -> mp4 in <dir> (draft = fast preview, final = 60 fps)
- `node cinema/cli.mjs inspect <file.mp4>` -> black frames, clipping, loudness, silence. Fix `error` items
- `node cinema/cli.mjs agent <dir> --goal "..." --model <id>` -> let the built-in agent do the whole loop
- `node cinema/make.mjs <dir> --review` -> contact sheet of frames to look at

## video.json
`{format:"9:16"|"16:9", theme, voice:"af_bella", speed, mx (60 portrait, 100 landscape), captions:"karaoke"|"pop", transition:"fade", music:"synth:calm|bright|tense", tail, scenes:[...]}`
Optional: `colors{bg,ink,ink2,cy,vi,mut}`, `logo{file,pos}`, `font`, `ttsLang`, `voiceFile`, `rtl`.
Scene = `{piece:"<recipe>", ...params, start:"<anchor>", at:{i0:"<anchor>"}}`.
Core recipes: title{title,sub} list{title,items[]} timeline{title,steps[{title,sub}]} quote{text,by} cta{title,button,url} logos{title,logos[]}. More via `catalog`.

## Anchors (when something appears)
`@n` = first word of sentence n (1-based), `@n+k` = k-th word after it, `word#2` = 2nd time that word is spoken, `A('word')`, or seconds. Prefer `@n` (works for any script).

## Rules that prevent failures
- Keep scene starts >= 1.5 s apart. First scene starts at the first sentence (`@1` or omit).
- One idea per scene, <= 8 words per line, text >= 30 px portrait. The linter enforces this; read its warnings.
- Assets go in `<dir>/assets/`. Logos: `node cinema/assets_find.mjs <name>`; never invent URLs.
- Custom visuals: add `<dir>/pieces/x.js` with `PIECES.x = (c) => {...}` only when no recipe fits (see SKILL.md "custom pieces").
- Long video (> 2 min): split script into chapters (title scene each), use `render --draft` first; final render is chunk-cached and resumable.

## Loop
new/edit -> check -> (fix) -> render --draft -> inspect -> (fix) -> render. Stop when check and inspect are clean; do not restyle a clean video.
Full details only if stuck: `skills/synthixx-motion/SKILL.md`.

## Approval gates (the engine enforces them; exit code 3 = not approved)
1. Write `<dir>/storyboard.md` (`## Scene N` per scene: on screen, real asset, camera move, beat). Show it. Wait for the user's yes.
2. Only then build: `node cinema/make.mjs <dir> --dry` makes the live preview (nothing encoded); the user watches it at `/preview/<project>`.
3. `render` / `--draft` work only after the user approved the storyboard and the preview. Any later edit makes the approval stale.
4. Record their approval with `node cinema/lib/approvals.mjs approve <dir> storyboard|preview --said "<their words>"`, or the Studio buttons.
5. The user's own click on Export in the Studio is their approval of that exact state. It is theirs alone: never press it, never call `/export` for them.

## Live editing in the Studio (the user watches)
Use the MCP tools (`node mcp/server.mjs`); everything you do shows live with your name and cursor, and is kept for the replay.
- Start with `editor_guide` (every style, move, look and parameter with its range). Then the loop: know the material, edit a round, `look`, fix, `look` again.
- Eyes: `look {at:[seconds]}` returns the real picture (footage, scenes, titles, colour) with brightness, clipping and colour numbers. Ears: `watch_footage {file}` returns
  frames, spoken words with times, pauses and shot changes. `add_media {path}` brings a file in from the disk.
- Build: `create_project` (script and scenes; `blank:true` for the user's own footage), `write_storyboard`, `dry_run`, `render` (after approval).
- Edit: `timeline_get`, then `timeline_ops` with `add_clip | move_clip | trim_clip | split_clip | set_clip | remove_clip | set_track`. `undo` takes back your last call. About 24 ops per call are shown one by one on the real controls, a longer call runs as a fast pass; a `warn` in an answer names a parameter that does nothing.
  Tracks: `F1` sounds, `A2` music, `V1` footage, `V2` b-roll, `F2` colour, `X1` titles. Name `V3`, `X2`, `S1`, `M1` or higher and the layer appears. Sources: `lib:<id>` or `assets/<file>`.
- You are the director, nothing here is a limit: `params.keys` moves any number, colour or text (`{"x":[[0,.2],[1,.7,"out"]]}`), `params.css` and `blend` style any clip, `speed` ramps, freezes and
  reverses, and `write_code` puts your own HTML/canvas/WebGL/GSAP animation on the timeline (kind `code`). Read `editor_guide` topics `motion` and `code`.
- Films of your own code: `film.html` in `assets/` imports `film.mjs`, one `code` clip per shot with your own `id`. `timeline_get` marks what a person changed by hand (`touched`): leave it.
  `video.json` of a blank project takes `fps` (24 to 60), `lufs` (-30 to -8) and `dur` (exact length); `window.exporting` is true in the export only.
- Work step by step with `act {steps[]}`: each step goes to a target (`search`, `lib:<id>`, `lane:<track>@<s>`, `time@<s>`, `clip:<id>`, `ctl:<parameter>`, `on:<clip id>`,
  `panel:audio|media|effects|transitions|elements|text|templates|story|scenes`, `doc:script|storyboard|scenes`, `monitor`, `gates`, `beats`), may search, carry an item (`drag`), then apply `ops` or propose `ghost:{label,ops}`.
- `propose_edit` for an edit the user accepts or rejects. `auto_edit` puts sounds, music, a look, or motion (`kind: motion`: joins and camera on footage) on the timeline.
  For talking footage: `tighten` (cuts the pauses, closes the gaps), then `captions` (the words really spoken, the spoken one lights up).
- Team work: use a different `by` per agent. `plan` publishes role and checklist, `claim` reserves a lane span (others get 409, the user never), `say` posts a line.
- The user can pause you (writes get 409) or revert your clips. Never replace the user's own clips. `auto_edit` puts sounds on visible moments and uses no whooshes; other sounds are your choice.
