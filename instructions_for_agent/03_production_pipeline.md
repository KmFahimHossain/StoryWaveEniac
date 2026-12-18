# 03 — Animated Story Production Pipeline

## Human Summary
> Defines the 6-stage step-by-step workflow for turning a story script into a finished 9–10 minute animated Remotion film, including the token-saving external chatbot handoff loop (`prompt.md` ↔ `response.md`) and 3-way parallel batching.

---

## For Agents

### 1. Core Creative Format
- **Target Runtime:** 9–10 minutes (`16,200–18,000+` frames at `30 fps`), structured as **Acts → Scenes → Shots**.
- **Default Resolution:** `1920×1080` (`16:9`) @ `30 fps` (or as set in `current_project/project_details.txt`).
- **Localization:** Follows `current_project/project_details.txt` (English `Poppins` + `en-US-BrianNeural`, Bangla `Hind Siliguri` + `bn-BD-PradeepNeural`, resolved via `getFontFamily(lang)` in `src/utils/fonts.ts`).
- **Visual & Audio Specs:** Follow `04_visual_style_guide.md` for all visuals and `05_audio_pipeline.md` for all audio/SFX.

---

### 2. External Chatbot Handoff Mode (Token-Saving Workflow)
For long-form stories (20–36 scenes + reusable character rigs + multi-layer environments), offload heavy scriptwriting and SVG/TSX generation to an external chatbot while the coding agent acts as **Product Manager & Integrator**:

1. **Single-Track or 3-Way Parallel Mode:**
   - **Standard:** `current_project/prompt.md` ↔ `current_project/response.md`
   - **3-Way Parallel (Recommended for Characters, Environments & Scenes):** `prompt1..3.md` ↔ `response1..3.md` so the user runs 3 independent chatbot tabs simultaneously.
2. **100% Independent-Chat Rule:** Every `prompt*.md` MUST be completely self-contained so it can be pasted into a brand-new chat with zero prior history. Include only:
   - The relevant slice of `story_foundation.json` / `story_plan.json`
   - Exact locked audio/word timestamps for that scene
   - Exact import paths and TypeScript prop signatures of existing Engine/Character/Environment components
   - Relevant visual rules from `04_visual_style_guide.md`
3. **Reference Images & Scripts:**
   - Do NOT paste a full multi-thousand-word source story into `prompt.md` when the user will attach it from `current_project/scripts/`.
   - On style-defining turns (Foundation, Character Rigs, Environment Sets), instruct the user to attach relevant images from `instructions_for_agent/visual_references/` and any custom images in `current_project/references_for_current_project/`.
4. **Integration, Auto-Clean & Progress Tracking:**
   - Before Stage 1 begins, share a concise stage/turn plan with the user showing how many turns each stage will take.
   - User pastes chatbot output into `response*.md` and replies `"ready"`.
   - Coding agent merges the files into `src/stories/<slug>/`, fixes any TypeScript/prop mismatches, runs `npx tsc --noEmit`, **clears `response*.md`**, writes the next `prompt*.md`, and reports overall **`%` completion progress** at the end of every turn.

---

### 3. Six-Stage Production Pipeline

Execute stages strictly in order, verifying each stage before advancing:

#### Stage 0 — Pre-Flight (Once per Session)
1. Confirm dependencies (`npm install`) and run `npx remotion skills update` once (`01_environment_setup.md`).
2. Read `current_project/project_details.txt` and check `current_project/scripts/` + `current_project/references_for_current_project/`.
3. Confirm with the user: **External Chatbot Handoff Mode** (1-way or 3-way parallel) vs. **Direct Agent Mode**.

#### Stage 1 — Story Foundation & Scene Breakdown
Create under `src/stories/<slug>/data/`:
- `story_foundation.json` — Cast sheet (proportions, palettes, poses, props), Location sheet (6-layer environments, lighting moods), Act/Scene roadmap, and emotional color script.
- `story_plan.json` & `<slug>.<lang>.json` — Full scene-by-scene narration, shot lists (4–7 shots per scene), camera moves, lighting moods, and SFX cues (`atPct`).
- Present a concise scene breakdown for user approval before audio synthesis.

#### Stage 2 — Audio Synthesis, Word Timestamps & SFX (`05_audio_pipeline.md`)
Handled locally by the coding agent:
1. Run `scripts/tts.mjs` to synthesize narration per scene, measure exact durations via `ffprobe`, stitch + normalize to `-16 LUFS`, and export `<slug>.<lang>.words.json` with restored punctuation.
2. Run `scripts/generate-sfx.mjs` for procedural SFX/ambience and organize music beds in `public/audio/`.

#### Stage 3 — Reusable Engine, Character Rigs & 6-Layer Environments (`04_visual_style_guide.md`)
Build all reusable assets **before** building scenes:
1. Reuse `src/engine/` (`CameraRig`, `LightingOverlay`, `WeatherParticles`, `types`) and `src/components/PillCaptions.tsx`.
2. Build one rigged `<g>` component per recurring character in `src/stories/<slug>/characters/`.
3. Build one 6-layer parallax `<AbsoluteFill>` stage per recurring location in `src/stories/<slug>/environments/`.
4. Verify `npx tsc --noEmit` passes with `0` errors.

#### Stage 4 — Scene-by-Scene Animation (`Scene01.tsx` .. `SceneN.tsx`)
Build scenes individually (or in 3-way parallel batches) under `src/stories/<slug>/scenes/`:
- Compose each scene from `<CameraRig>` → `<Environment>` (mounting Characters in Layer 3 `children`) → `<WeatherParticles>` → `<LightingOverlay>`.
- Break each 15–30s scene into **4–7 dynamic `<Sequence>` shots** synced to exact word timestamps.
- After each batch: integrate, clear `response*.md`, run `npx tsc --noEmit`, and periodically inspect visual stills (`npx remotion still ...`).

#### Stage 5 — Master Timeline Assembly
Create `src/stories/<slug>/<StoryTitle>.tsx` and register it in `src/Root.tsx`:
- Sequence all scenes with `<Series>` or `<TransitionSeries>` so only the active scene mounts in the DOM.
- Wire the 4-track audio mix (`Narration`, `Ambience`, ducked `Music`, and `atPct`-synced `SFX`) plus global `<PillCaptions />` above all scenes.

#### Stage 6 — Verification, Preview & Approved Final Render
1. Run `npx tsc --noEmit` (0 errors) and `npx remotion versions` (exact match).
2. Render single preview still(s) (`npx remotion still ...`) for key frames so the user can inspect visuals and give feedback against the QA checklist in `04_visual_style_guide.md`.
3. When the user asks to watch/preview the video, launch **Remotion Studio (`npm run dev`)** — **never** run a full MP4 render without explicit user approval.
4. **Only after explicit user approval**, render a draft (`--scale=0.75` → `1440×810`) or the final `1080p` MP4 (`npm run render -- <CompId> out/<slug>-final-1080p.mp4`).
