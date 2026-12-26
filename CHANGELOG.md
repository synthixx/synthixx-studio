# Synthixx Cinema engine changelog

## 3.13.0 - New licence: free to install and use, also commercially; the code may not be copied into other work, changed and shared, or resold. Versions up to 3.12 stay MIT for those who have them.
- Films from outside
- Export: cuts that lie between two frames showed the next clip one frame late, or one black frame. Every picture is now the right one.
- Export: a colour look ends exactly at its last frame; two that touch both coloured the frame at the join.
- Export: the loudness is measured after the mix and corrected (short films with a quiet start came out 1 to 2 LU too low).
- The MCP server finds its own Studio on 5050 to 5059, so another program or an older copy on 5050 no longer blocks it.
- `look` never shows an old film: its page is opened again when a page, script, picture or data file in `assets/` changed.
- Film code is typed on screen and in the replay: `assets/*.mjs` and `*.js`, not only `.html`. Folders inside `assets/` and `*.min.*` files stay quiet.
- `video.json` of a blank project may set the export: `fps` (24 to 60), `lufs` (-30 to -8, usual -16) and `dur`, the exact length. The preview has the same length and a line on the timeline shows the cut. A wrong value is refused with its name.
- `window.exporting` in a code clip is true in the export and false in the preview and in `look`.
- `add_clip` takes an id of your own (a letter, then letters, digits, `_` or `-`, at most 40; taken, `voice`, `c1` and `g1` are refused), the same for `newId` of a split. A refused colour clip no longer changes another clip with that id.
- `timeline_get`: `touched: true` on clips a person changed by hand, and `touched`, the list that also has the ones they removed.
- Export cache: a clip is drawn again when it, a page, script, picture or data file changes, not when a sound does or the same code is saved again.
- One browser launcher (`cinema/lib/browser.mjs`): `CHROME`, Playwright's own, then the installed Chrome or Edge.
- `doctor`: voice tools, Kokoro and alignment are optional and no longer a failure.
- `/api/health` has the `version`. The MCP server says when another program uses the port, and a second start of the Studio ends with one plain line (exit 1). `ENGINE_VERSION` is now the full version, the same as in `package.json`.
- Desktop app: it opened port 0 instead of the free port it was given.
- A second export works while a player still has the first one open (Windows). Other websites can no longer reach the Studio through a picture address.
- The font licence moved out of `LICENSE` to `vendor/fonts/OFL.txt`.
- Cursors step out of the picture while the film plays. New README recording.

## 3.12 - The AI is the director
- Keyframes on every number, colour and text of a clip (`params.keys`, 8 easings or a bezier), shown as curves in the inspector and diamonds on the timeline.
- Layers without end: `V3`.., `X2`.., `S1`.., `M1`.. appear when they are named. `params.css`, 13 blend modes, rotation, speed ramps, freeze and reverse. Sounds take speed, pan, filters and a keyed volume.
- Code clips: `write_code` saves an HTML page to `assets/`, kind `code` puts it on a V or X track. `cinema/lib/codeclip.js` gives it the film clock and repeatable random numbers.
  It runs in a sandbox without the Studio's origin, so it cannot approve or export. Its errors come back in `look`.
- The export draws such clips with the preview's own code (`drawClips` in `cinema/compose.mjs`); plain footage stays pure FFmpeg.
- Ranges in the manual are usual values, not limits. `look` takes up to 48 times. A library id that does not exist is refused at once, with near matches.
- The look of the Studio: black and red, from the logo. The colour look is a sheet over the film, so it also covers code clips.

## 3.11 - Studio v3
- New editor UI (`desktop/studio/`), replaces `desktop/studio.html`. Show mode for watching, 1:1 projects, blank projects for own footage.
- Live view: scripts, storyboards, scenes and timeline edits appear as the AI makes them, also when it writes files directly. Follow opens the project the AI works in.
- Replay: `session.jsonl` + `ops.jsonl` play a whole build back offline (`desktop/session.mjs`). Built-in crew for auto edit (`desktop/crew.mjs`).
- Colour: three wheels, exposure, contrast, saturation, warmth and tint (`correctionCube` in the export, an SVG filter in the preview), with parade, vectorscope and histogram.
- Sound: mixer with faders, mute, solo and meters. Footage: transitions, camera moves, speed. Titles: 3 more styles and 4 more moves. 15 drawn elements (`params.shape`).
- Layouts (Edit, Colour, Sound, Show), Ctrl+K search, filmstrips from real scene frames (`desktop/frames.mjs`), minimap, activity history.
- `auto_edit` kind `motion` and a Motion agent in the crew. Auto sounds also land on titles and elements, so footage projects get them too.
- Titles track `X1`, split, duplicate, fades, footage placement, source in-point and track volume; undo for users and agents.
- Preview and export share `cinema/lib/overlay.js`; output is converted to and tagged BT.709. Blank projects export through `cinema/export.mjs`.
- The user's own Export click records the approval; agents are still refused (exit 3 / 409). The local server refuses foreign Origin and Host headers.
- Automatic sounds never use whooshes. Auto edit never replaces the user's own clips.
- Made for an AI editor. MCP: `editor_guide` (generated from the code, `mcp/guide.mjs`), `look` (the composed picture plus numbers, `desktop/frames.mjs` opens the Studio
  page as `?shot`), `watch_footage` (`cinema/lib/listen.mjs`: words, pauses, shot changes, frames), `add_media`, `list_projects`, `play_preview`; real schemas for `ops`;
  unknown parameters come back as `warn` (`cinema/lib/params.mjs`). Calls sent at the same time under one name wait for each other; one undo takes a whole call back.
- Agent edits are performed on the real controls: tiles, sliders, wheels and faders move while the picture changes, also in the replay. With several agents one leads the screen at a time.
- `auto_edit` kinds `tighten` and `captions`, title style `caption` with the spoken word lit up.
- Tests: `npm test`. `test/parity.test.mjs` compares preview and export pictures.

## 3.10 - Style Packs
- `styles/<id>/` packs: style.json (defaults merged under project video.json, pacing, grammar), STYLE_CARD.md, sample/, pieces/, assets/ (fonts), poster.jpg, preview.mp4. Loader `cinema/lib/styles.mjs`, CLI `cinema/styles.mjs` (list/show/card/validate/apply/clear). Set `"style":"<id>"` in video.json.
- 4 original packs: synthixx-core, synthixx-paperline, synthixx-volt, synthixx-clay (palettes inspired by general design conventions; no third-party template code copied).
- Captions accept color/bg/hi/shadow; storyboard apply no longer overrides a pack's defaults.
- Style Gallery `/styles` (desktop/style_routes.mjs), agent tools list_styles/style_card/apply_style, skill agent/skills/styles.md.

## 3.6 — Agent + Live Studio
- `agent/`: provider adapters (Anthropic, OpenAI-compatible), tools, loop (budgets, pause/resume/cancel, approvals, persistence, fallback, context budgeting), skills, mock/Demo model, benchmark, tests (`agent/test/adapters.mjs`).
- `desktop/live.html` Live Studio (`/live`), `/api/agent/*`, `/api/models`. `cli.mjs agent`.
- `cinema/lib/{history,checkrun}.mjs` shared.

## 3.5 — Intelligence layer
- `cinema/cli.mjs` (templates/new/catalog/check/render/inspect/history/dataset, JSON output), `AGENT_CARD.md`, `cinema/lib/inspect.mjs` (rendered-video QA), `cinema/lib/catalog.mjs` (shared), 7 templates + `@n` sentence anchors.
- Studio: template picker, project history snapshots + restore API.
- `list` recipe auto-fits long item text; landscape templates use mx 100.
- docs/INTELLIGENCE.md: audit vs Video Intelligence blueprint, gaps.

## 3.4 — Studio
- `desktop/`: full studio UI (blueprint design): preview player, timeline (scenes, exact words, waveform, captions, sfx, music), scene inspector with "pick word" anchoring, drag-reorder, undo/redo, autosave, assets manager (upload, logo finder, photo fetch, reference analysis), brand packs (colours, font, logo, voice, music; applied per project), skills (recipes catalog incl. project recipes, saved presets, AI brief), export (draft, final, both formats). Auto layout from script.
- Engine: `video.json` `font`/`fontFile`/`logo`; `build/scenes.json`; Windows python command (`SYNTHIXX_PYTHON`).

## 3.3 (Phases B-H)
- B: captions, 6 recipes, camera/morph helpers, music bed (synth/file), reference analyzer, assets prep, lint + schema validation.
- C: `desktop/` studio (local server + Electron shell). D: `farm/` distributed render. E: `saas/` API + web editor + credits. F: `master.mjs`, `ttsLang`, `voiceFile`, `rtl`, unicode anchors. G: `recipe.mjs` packs, `mcp/` server. H: design docs.

## 3.2 (Phase A)
- Render: chunked content-addressed cache + resume, dynamic worker queue, `--draft` (half-res, ~4x faster preview), adaptive motion blur, static-frame dedupe. Real speedup ~1.7x on the software rasteriser (cold 40 s video: ~6.5 min; draft ~90 s). GPU would be needed for more.
- Exact word timing: `lib/align.py` (sherpa-onnx ASR token timestamps, char-aligned to the script, snapped to audio onsets). Models in `cinema/models` (offline). Opt out with `"align": false` in video.json. Anchors `A('word')` now follow the real audio. Falls back to estimates if sherpa_onnx is missing.
- Frame 0 now renders correctly (seek offset 1e-4 s). Never put `contain:` on `#cam`/`.sc` (blanks the output).
- `--dry`: voice + anchors + bounds + duration/ETA without rendering. `doctor.mjs`: environment check. `golden.mjs [--draft]`: regression run over all examples.

## 3.7
- Live Editor (/editor): shared timeline + op log, humans and agents edit live, agent cursors, undo, WebAudio preview, export.
- Asset library auto-setup (cinema/library.mjs, setup.sh): sfx, music, LUTs, fonts; optional Freesound/Pexels/zip packs.
- Agent tools: library_search, timeline_get, timeline_ops, auto_sfx/music/grade.

## 3.8
- Voice Doctor (audio/voice_doctor.py): denoise, hum, repeat/false-start removal, gap normalisation, EQ/loudness, delivery report. Automatic for own recordings (voiceFile).
- Storyboard Director (cinema/lib/storyboard.mjs): plan + critic, CLI, agent tools storyboard_plan/storyboard_check, skill storyboard.
- stat piece: caption spacing; docs/VOICE_AND_STORYBOARD.md

## 3.9
- Voice Doctor: RNNoise neural denoiser, Otsu speech detection, sound-based repeat finder (no ASR needed), never cuts by script unless match >= 85%.
