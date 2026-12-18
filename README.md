# StoryWaveEniac — Remotion Animated Story Pipeline

A clean, ready-to-use GitHub template for creating **cinematic 2D animated story videos (9–10 minutes)** with [Remotion](https://www.remotion.dev/) and an AI coding agent (Antigravity, Claude Code, Cursor, Codex, etc.).

Instead of building animations from scratch every time, this repo gives you a complete studio pipeline: reusable cinematography components, a documented 2D storybook visual style (with built-in visual references), free automated voiceover + word-synced captions + SFX, and a token-saving workflow for long-form stories.

---

## What This Pipeline Produces
- **Cinematic 2D Geometric Storybook Visuals:** Clean dark-outlined characters animated with breathing, blinking, lip-sync, and gestures inside 6-layer parallax environments.
- **Film-Grade Atmosphere:** Virtual camera moves (pans, zooms, handheld drift, impact shake), 9 lighting moods, volumetric light cones, 3-depth parallax rain/particles, and subtle 35mm grain.
- **Automated 4-Track Audio:** Free single-narrator Edge TTS voiceover (`-16 LUFS` mastered), ambient beds, auto-ducked background music, and beat-synced procedural SFX.
- **Word-Synced Captions:** Clean bottom pill captions with `#FFA500` active word highlighting (supports English and Bangla out of the box).

---

## How the Workflow Works

1. **Brief & Script:** Fill in `current_project/project_details.txt` (topic, duration, aspect ratio, language) and drop your story script into `current_project/scripts/`.
2. **Plan & Audio:** Your coding agent breaks the story into Acts, Scenes, and Shots, then generates the narration MP3, exact word timestamps, and sound effects automatically.
3. **Reusable Cast & Sets:** Characters and 6-layer parallax locations are built once and reused across every scene for visual consistency.
4. **Scene-by-Scene Animation:** Each scene is assembled with multiple camera shots synced to the narration.
   - *Optional Token-Saving Mode:* For long 9–10 minute videos, your coding agent can act as a Project Manager—writing self-contained prompts to `current_project/prompt.md` for you to run in any external chatbot, then pasting the reply into `current_project/response.md` and saying `"ready"` to integrate and verify automatically.
5. **Preview & Render:** Review frames as preview stills or scrub through the live timeline in **Remotion Studio** (`npm run dev`), then approve the final MP4 render when you're happy with it.

---

## Quick Start

### 1. Prerequisites
- **Node.js** v18+ (v22 LTS recommended) & **npm**
- **FFmpeg** installed and available on your `PATH`
- **Git**

### 2. Clone & Install
```bash
git clone https://github.com/KmFahimHossain/StoryWaveEniac.git
cd StoryWaveEniac
npm install
npx remotion skills update
```

### 3. Add Your Story
1. Open [`current_project/project_details.txt`](./current_project/project_details.txt) and fill in your topic, target length, aspect ratio, and language.
2. Put your source story script in `current_project/scripts/` (and any optional custom style references in `current_project/references_for_current_project/`).

### 4. Start Building
Open the repository in your AI coding IDE (Antigravity, Claude Code, Cursor, Codex) and say:
> *"Read `AGENTS.md` and `current_project/project_details.txt`, then let's start the new animated story."*

---

## Useful Commands

```bash
# Preview and scrub through your video live in the browser
npm run dev

# Render a single preview image (PNG) at frame 30
npx remotion still StoryVideo out/preview.png --frame=30

# Render a fast draft MP4 (1440x810 HD)
npx remotion render StoryVideo out/draft.mp4 --scale=0.75

# Render the final 1080p MP4
npm run render -- StoryVideo out/final-1080p.mp4

# Verify TypeScript and Remotion package versions
npx tsc --noEmit
npx remotion versions
```

---

## Project Layout at a Glance

| Folder / File | What It's For |
| :--- | :--- |
| `current_project/` | Your active workspace: video brief (`project_details.txt`), story `scripts/`, optional `references_for_current_project/`, and `prompt.md` / `response.md` |
| `src/engine/` | Reusable cinematography components (`CameraRig`, `LightingOverlay`, `WeatherParticles`) |
| `src/components/` | Reusable UI overlays (`PillCaptions`) |
| `src/stories/` | Where each new animated story's characters, environments, and scenes are built |
| `scripts/` | Automated Edge TTS narration + word-timing (`tts.mjs`) and procedural SFX (`generate-sfx.mjs`) |
| `public/audio/` | Generated narration, music beds, ambience loops, and sound effects |
| `instructions_for_agent/` | Detailed pipeline guides (`01`–`05`) and the built-in `visual_references/` gallery |
| `AGENTS.md` | Automatic rulebook read by AI coding agents |

---

## Guides & Customization
Want to tweak the visual style, audio mix, or production steps? Everything is cleanly organized inside [`instructions_for_agent/`](./instructions_for_agent/):
- [01 — Environment & Setup](./instructions_for_agent/01_environment_setup.md)
- [02 — Repository Structure](./instructions_for_agent/02_repo_structure.md)
- [03 — Production Pipeline](./instructions_for_agent/03_production_pipeline.md)
- [04 — Visual Style Guide](./instructions_for_agent/04_visual_style_guide.md) *(includes curated visual references)*
- [05 — Audio & SFX Pipeline](./instructions_for_agent/05_audio_pipeline.md)
