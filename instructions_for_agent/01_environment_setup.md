# 01 — Environment & Setup Reference

## Human Summary
> Lists every system tool (Node.js, FFmpeg, Git), Remotion package, skill update command, and standard CLI command required to install, preview, and render videos in this repository.

---

## For Agents

### 1. System Prerequisites
Verify these tools are available on `PATH`:

| Tool | Recommended Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | v18+ (v22 LTS recommended) | Runs Remotion CLI, bundler, Studio, and audio scripts |
| **npm** | v9+ (bundled with Node.js) | Package management |
| **FFmpeg / ffprobe** | Recent full build | Audio stitching, duration probing, `-16 LUFS` normalization, WAV → MP3 |
| **Git** | Any recent version | Version control |

Quick check:
- **PowerShell (Windows):** `node -v; npm -v; ffmpeg -version | Select-Object -First 1; git --version`
- **Bash (macOS/Linux):** `node -v && npm -v && ffmpeg -version | head -n 1 && git --version`

### 2. Pinned Packages & Version Rule
`remotion` and **every** `@remotion/*` package MUST stay pinned to the exact same version:
- Add packages via `npx remotion add <package>` or `npm install --save-exact`.
- Upgrade all Remotion packages together via `npm run upgrade`.
- Verify alignment anytime with `npx remotion versions`.

**Installed stack (`package.json`):**
- Core: `remotion`, `@remotion/cli`, `react`, `react-dom`, `lucide-react`
- Storytelling: `@remotion/transitions`, `@remotion/media-utils`, `@remotion/captions`, `@remotion/google-fonts`, `@remotion/layout-utils`, `@remotion/shapes`, `@remotion/paths`, `@remotion/noise`, `@remotion/motion-blur`
- Dev / Audio: `typescript`, `@types/react`, `@types/web`, `@andresaya/edge-tts`

### 3. Remotion Agent Skills (`.agents/skills/`)
- Skills are pre-installed in `.agents/skills/` and tracked in `skills-lock.json`.
- Update **once per session/project**: `npx remotion skills update`
- If missing for another agent IDE: `npx remotion skills add --agent <agent-name>` (e.g., `antigravity`, `claude-code`, `cursor`, `codex`).

### 4. Standard CLI Commands

| Task | Command |
| :--- | :--- |
| Install dependencies | `npm install` |
| Preview live in Remotion Studio | `npm run dev` |
| Type-check TypeScript | `npx tsc --noEmit` |
| Verify Remotion versions | `npx remotion versions` |
| Render a preview still (PNG) | `npx remotion still <CompositionId> out/check.png --frame=<N>` |
| Render fast draft (`1440×810`, exact integer scale) | `npx remotion render <CompositionId> out/draft.mp4 --scale=0.75` |
| Render final `1080p` MP4 | `npm run render -- <CompositionId> out/final.mp4` |

> **Windows Note:** Rendering compositions that load `@remotion/google-fonts` requires network access to `fonts.gstatic.com` during Chromium bundling/render; run `remotion still` and `remotion render` outside offline sandboxes. Always use `--scale` values that yield exact even integer dimensions (`0.5` → `960×540`, `0.75` → `1440×810`, `1` → `1920×1080`).
