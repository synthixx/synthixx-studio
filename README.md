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

[Watch with sound (MP4)](studio-live.mp4). A real 60 fps recording of the Studio, edited by four agents. Nothing is scripted.

</div>

## What you get

- **A live editor in your browser** (`localhost:5050`): library, preview, inspector, timeline with a beat lane and a red/green quality-gate strip.
- **Agents as teammates.** Each AI that connects over MCP appears with its own colour and cursor, says what it is doing, claims a lane so two agents never collide, and proposes **ghost edits** you Accept or Reject. You can pause or revert one agent.
- **Real edits, not a demo.** Every accepted edit is a timeline operation. The gate strip is computed from the real timeline.
- **Approval gates enforced in the engine.** `storyboard.md` is approved first, the video then plays as a live preview with no encode, and `render` is refused (exit code 3) until you approved both. There is no approve tool for agents.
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
claude mcp add --scope user synthixx -- node mcp/server.mjs
```

Other MCP clients: register `node <path>/mcp/server.mjs` as a stdio server. Tools: `plan`, `claim`, `say`, `act`, `presence`,
`timeline_get`, `timeline_ops`, `propose_edit`, `gates`, `library_search`, `auto_edit`, `write_storyboard`, `approvals_status`, `dry_run`, `render`.

Then tell your AI one sentence, for example "edit the project `launch` so every beat has a sound", and watch the Studio.

## Part of Motion Graphics Master

This repo is the engine and editor. The full autonomous skill (script, voice, storyboard, art direction, QA gates) that uses it is
[synthixx/motion-graphics-master-skill](https://github.com/synthixx/motion-graphics-master-skill). Both are MIT.

## License

MIT. GSAP is fetched from npm under its own licence and is not redistributed here.
