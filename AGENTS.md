# Agent Instructions — Remotion Animated Story Pipeline

## Human Summary
> This is the automatic entry-point rulebook that AI coding agents (Antigravity, Claude Code, Cursor, Codex) read first when opening this repository. It tells the agent which guides to read, what pre-flight checks to run once, and the non-negotiable Remotion coding rules to obey.

---

## For Agents

### 1. Pre-Flight Checklist (Run ONCE per Session)
Before writing or editing any video code:
1. **Read the core guides** (each file is the single source of truth for its domain):
   - `instructions_for_agent/01_environment_setup.md` — dependencies, versions & CLI commands
   - `instructions_for_agent/02_repo_structure.md` — folder layout & reusable engine paths
   - `instructions_for_agent/03_production_pipeline.md` — 6-stage workflow & external chatbot handoff (`prompt.md` ↔ `response.md`)
   - `instructions_for_agent/04_visual_style_guide.md` — exact 2D visual language & `visual_references/`
   - `instructions_for_agent/05_audio_pipeline.md` — Edge TTS narration, word timestamps & 4-track audio mix
2. If `node_modules/` is missing, run `npm install`.
3. Run **`npx remotion skills update` ONCE** at the start of a session/project (do not repeat on every turn).
4. Read `current_project/project_details.txt` (Name/Topic, Approximate duration, Ratio, Language). If empty or incomplete, ask the user before proceeding.

### 2. Mandatory Remotion Engineering Guardrails
Consult the relevant skills in `.agents/skills/remotion-*` and obey these hard rules on every file:
1. **100% Frame-Driven Motion:** Drive all animations from `useCurrentFrame()`, `interpolate()`, and `spring()`. **Never** use CSS `transition`, CSS `@keyframes`, `setTimeout`, or `requestAnimationFrame`.
2. **Deterministic Rendering:** Never use `Math.random()` in render—use `random("seed")` from `remotion` or `noise2D` from `@remotion/noise`.
3. **Clamped Interpolations:** Always pass `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }` to `interpolate()` unless unbounded extrapolation is intentionally required.
4. **Static Assets via `staticFile()`:** Place all audio/media in `public/` and load them exclusively via `staticFile("...")`.
5. **Exact Package Versions:** Keep `remotion` and all `@remotion/*` packages pinned to the exact same version (`--save-exact` or `npx remotion add`). Verify with `npx remotion versions`.
6. **Mandatory Verification Before Completion:** Always pass `npx tsc --noEmit` (0 errors), `npx remotion versions`, and visual still checks (`npx remotion still ...`) before reporting completion.
7. **Never Render Full Videos Without Explicit Approval:** **NEVER** run `remotion render` or `npm run render` without the user's explicit permission. When the user asks to see or preview work, launch Remotion Studio (`npm run dev`) and/or render a single preview still image (`npx remotion still ...`) so the user can review and give feedback first.
8. **Keep Guides Updated (After User Approval):** Whenever the user changes or introduces a new preference, rule, visual pattern, audio setting, or workflow decision in chat, suggest adding it to the appropriate guide in `instructions_for_agent/` (or `AGENTS.md`) and update the file after the user approves.
9. **Repository Hygiene:** Never commit `node_modules/`, `out/`, `build/`, or `.remotion/`.
