<div align="center">

<img src="brand/synthixx-sx.png" width="84" alt="Synthixx logo">

# Synthixx Studio

### The open-source AI video editor that your AI drives

Connect Claude Code, Codex, Gemini CLI or Cursor over **MCP**, give it one sentence, and watch it edit a real timeline:
named cursors, claimed lanes, sounds dropped on the beat, and every proposal waiting for your yes.

[![License: MIT](https://img.shields.io/badge/License-MIT-red.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-server-7A5AF8)](#connect-your-ai)
[![60 fps](https://img.shields.io/badge/render-60_fps-18A058)](#what-you-get)
[![Skill](https://img.shields.io/badge/skill-motion--graphics--master-D97757)](https://github.com/synthixx/motion-graphics-master-skill)

<a href="studio-live.mp4"><img src="studio-live.gif" width="520" alt="Synthixx Studio: four AI agents edit a real video timeline live over MCP, with cursors, claimed lanes and approval gates"></a>

[Watch with sound (MP4)](studio-live.mp4). A real 60 fps recording of four agents editing, made with version 3.10. The interface has changed since.

</div>

## What you get

- **A live editor in your browser** (`localhost:5050`). As soon as an AI starts work you see all of it: the script being typed,
  the storyboard, the scenes, every sound carried from the library to its lane. The editor moves to the project the AI is working in.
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
- **Motion tools.** Transitions between clips, slow camera moves, speed from 0.25x to 4x, animated text styles, and drawn elements such as arrows,
  rings, checks, countdowns and spotlights.
- **Layouts for the job.** Edit, Colour, Sound and Show, filmstrips and a minimap on the timeline, and one search for everything (`Ctrl K`).
- **The preview is the export.** The same code draws titles, elements, footage, transitions and colour in both, and a test compares the pictures.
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

## Connect your AI

```powershell
claude mcp add --scope user synthixx -- node "<path>/mcp/server.mjs"
```

The **Connect** button in the Studio shows this command with your real path. Other MCP clients: register `node <path>/mcp/server.mjs`
as a stdio server. Main tools: `create_project`, `write_storyboard`, `timeline_get`, `timeline_ops`, `act`, `propose_edit`, `auto_edit`,
`library_search`, `plan`, `claim`, `say`, `presence`, `gates`, `approvals_status`, `dry_run`, `render`.

Then tell your AI one sentence, for example "edit the project `launch` so every beat has a sound", and watch the Studio.

## Tests

```powershell
npm test             # needs FFmpeg and the Playwright browser from setup
```

## Part of Motion Graphics Master

This repo is the engine and editor. The full autonomous skill (script, voice, storyboard, art direction, QA gates) that uses it is
[synthixx/motion-graphics-master-skill](https://github.com/synthixx/motion-graphics-master-skill). Both are MIT.

## License

MIT. GSAP is fetched from npm under its own licence and is not redistributed here.
