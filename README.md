<div align="center">

<img src="brand/synthixx-sx.png" width="84" alt="Synthixx logo">

# Synthixx Studio

### The free video editor that your AI drives, live, over MCP

Connect Claude Code, Codex, Gemini CLI or Cursor over **MCP**, give it one sentence, and watch it edit a real timeline:
named cursors, claimed lanes, sounds dropped on the beat, and every proposal waiting for your yes.

[![License: free to use](https://img.shields.io/badge/license-free_to_use,_code_reserved-red)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-server-7A5AF8)](#connect-your-ai)
[![60 fps](https://img.shields.io/badge/render-60_fps-18A058)](#what-you-get)
[![Skill](https://img.shields.io/badge/skill-motion--graphics--master-D97757)](https://github.com/synthixx/motion-graphics-master-skill)

<a href="studio-live.mp4"><img src="studio-live.gif" width="800" alt="Synthixx Studio: four AI agents edit a video live over MCP. One places footage, one writes animation code, one turns the colour wheels, one drops the sounds, then the film plays"></a>

[Watch with sound (MP4)](studio-live.mp4). A real recording of version 3.12: four scripted agents edit over MCP. The GIF is sped up, the MP4 runs at real speed with the sound added afterwards.

</div>

## What you get

- **A live editor in your browser** (`localhost:5050`). As soon as an AI starts work you see all of it: the script being typed,
  the storyboard, the scenes, every sound carried from the library to its lane. The editor moves to the project the AI is working in.
- **Made for the AI to use.** Over MCP the AI reads the editor's own manual, watches and hears your footage (frames, spoken words with times,
  pauses, shot changes), edits, looks at the real picture, and fixes what it does not like. You say what you want and watch.
- **You see the hand, not only the result.** The cursor opens the panel, picks the tile, carries it to the lane, then turns the real sliders and
  colour wheels while the picture and the scopes change. Titles are typed on the picture, cuts are sliced, faders move.
- **Talking footage in two steps.** `Cut pauses` removes the silences and closes the gaps, `Captions` writes what is said and lights up each word.
  Both run on your computer.
- **Agents as teammates.** Each AI that connects over MCP has its own colour and cursor, says what it is doing and claims a lane so two
  agents never collide. It can propose edits you accept or reject. You can pause one agent or revert its work.
- **Auto edit without any AI connected.** A built-in crew of six (Director, Motion, Sound, Music, Colour, Critic) joins the clips, moves the
  camera over still pictures, puts sounds on the beats, picks music, grades the picture and reads the checks. All at once, each with a cursor.
- **Replay.** Every build is recorded as events in the project folder. Play it back later, offline, from the empty page to the finished film.
- **Edit by hand.** Move, trim, split, duplicate, snap, undo. Titles, footage, b-roll, colour looks, fades and volume. Start from a script,
  or from an empty 16:9, 9:16 or 1:1 timeline with your own files. Press `?` in the Studio for the keys.
- **Colour like a grading room.** Shadow, midtone and highlight wheels, exposure, contrast, warmth and tint on top of the looks, with a live
  RGB parade, vectorscope and histogram.
- **Sound with a mixer.** One fader per lane, mute, solo, level meters and a live spectrum.
- **Motion tools.** Transitions between clips, slow camera moves, speed ramps, freezes and reverse, animated text styles, and drawn elements such as arrows,
  rings, checks, countdowns and spotlights.
- **Layouts for the job.** Edit, Colour, Sound and Show, filmstrips and a minimap on the timeline, and one search for everything (`Ctrl K`).
- **The preview is the export.** The same code draws titles, elements, footage, transitions and colour in both, and a test compares the pictures.
- **No ceiling for the AI director.** Styles and moves are shortcuts, not limits. Every number, colour and text takes keyframes with easing, layers stack
  as high as needed, any clip takes CSS and 13 blend modes, footage ramps, freezes and runs backwards. What is still missing the AI writes itself: `write_code`
  puts its own HTML, canvas, WebGL or GSAP animation on the timeline, in a sandbox, and the export draws it frame by frame.
- **Films written as code.** A page in `assets/` that imports your `film.mjs` runs on the timeline, one clip per shot, and every save of the code is shown being
  typed. `video.json` of a blank project may set the export: `"fps": 30` (24 to 60), `"lufs": -14` (usual is -16) and `"dur": 12`, the exact length that no sound
  tail can stretch. `window.exporting` tells the page when to spend time on quality. An agent names its own clips and is told which ones you touched by hand.
- **Approval gates for agents, enforced in the engine.** An agent cannot render until you approved the storyboard and the preview
  (exit code 3). When you press **Export** yourself, that click is your approval of what is on screen. There is no approve tool for agents.
- **GSAP pieces, Playwright capture, FFmpeg encode** at 60 fps, with a local Kokoro voice and word alignment.

## Quick start

```powershell
git clone https://github.com/synthixx/synthixx-studio
cd synthixx-studio
npm run setup        # npm install, GSAP, engine check (needs Node 20+, FFmpeg)
npm run studio       # opens http://localhost:5050
```

With the [skill](https://github.com/synthixx/motion-graphics-master-skill) you do not need these steps: it asks once, installs the Studio and connects it to your AI.

The Studio draws with Playwright's browser, or with the Chrome or Edge you already have (`CHROME=/path/to/chrome` picks one). The computer voice and word
alignment are optional; the check says so. If another program uses port 5050,
start with another one (`PORT=5051`): your AI's MCP server looks for this Studio on 5050 to 5059 by itself. `/api/health` says which version is running.

## Connect your AI

```powershell
claude mcp add --scope user synthixx -- node "<path>/mcp/server.mjs"
```

The **Connect** button in the Studio shows this command with your real path. Other MCP clients: register `node <path>/mcp/server.mjs`
as a stdio server. Main tools: `create_project`, `write_storyboard`, `editor_guide`, `add_media`, `watch_footage`, `timeline_get`, `timeline_ops`,
`auto_edit`, `look`, `write_code`, `act`, `propose_edit`, `undo`, `library_search`, `plan`, `claim`, `say`, `presence`, `gates`, `approvals_status`, `dry_run`, `render`.

Then tell your AI one sentence, for example "make a 30 second short from `C:\videos\talk.mp4`, cut the pauses, add captions and a warm look",
and watch the Studio.

Speech to text (captions, spoken words) uses [faster-whisper](https://github.com/SYSTRAN/faster-whisper) with a model on your computer:
`pip install faster-whisper`, then once `python -c "from faster_whisper import WhisperModel; WhisperModel('small')"`. Everything else works without it.

## Tests

```powershell
npm test             # needs FFmpeg and Playwright's browser, Chrome or Edge
```

## Part of Motion Graphics Master

This repo is the engine and editor. The full autonomous skill (script, voice, storyboard, art direction, QA gates) that uses it is
[synthixx/motion-graphics-master-skill](https://github.com/synthixx/motion-graphics-master-skill). Both are free to use.

## Author

Made by **[Jawad Zaheer Kyani](https://www.synthixx.com/founder)**, founder of [Synthixx](https://www.synthixx.com), Islamabad, Pakistan.
Want the film without the work? [Synthixx makes it for you](https://www.synthixx.com/contact?from=studio).

## License

[Synthixx Use License](LICENSE). Anyone may install and use the Studio for free, also commercially, and owns the films made with it.
Copying the code into something else, sharing changed versions, or reselling it needs our written permission. Versions up to 3.12 were
published under MIT and stay so for those who have them.

GSAP is fetched from npm under its own licence and is not redistributed here.
The fonts have their own licence: Inter in `vendor/fonts` is under the SIL Open Font License 1.1, its text is in [vendor/fonts/OFL.txt](vendor/fonts/OFL.txt).
DM Sans and Montserrat in `styles/*/assets/fonts` are under the same licence.
