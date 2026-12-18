# 02 — Repository Structure

## Human Summary
> A complete folder-by-folder map of the repository so you immediately know where scripts, visual references, reusable animation components, audio assets, and generated story files belong.

---

## For Agents

### Directory Tree

```text
.
├── .agents/                                  # Installed Remotion skills (auto-discovered by AI IDEs)
├── .vscode/
│   └── settings.json                         # Disables noisy Markdown lint warnings in VS Code
├── instructions_for_agent/                   # Permanent pipeline docs & reference gallery
│   ├── visual_references/                    # 7 curated character style & scene archetype frames
│   ├── 01_environment_setup.md               # Prerequisites, packages, skills & CLI commands
│   ├── 02_repo_structure.md                  # This file — repository layout
│   ├── 03_production_pipeline.md             # 6-stage story workflow & chatbot handoff protocol
│   ├── 04_visual_style_guide.md              # Complete 2D visual language & shot archetypes
│   └── 05_audio_pipeline.md                  # Edge TTS narration, word timestamps & 4-track mix
├── current_project/                          # Active workspace for the story currently in production
│   ├── references_for_current_project/       # Custom per-project visual references (.gitkeep)
│   ├── scripts/                              # Source story script(s) for the current project (.gitkeep)
│   ├── project_details.txt                   # Active video brief (Name/Topic, Duration, Ratio, Language)
│   ├── prompt.md                             # External chatbot prompt handoff file
│   └── response.md                           # External chatbot response handoff file
├── public/
│   └── audio/                                # Static audio assets: narration, music beds, SFX (.gitkeep)
├── scripts/                                  # Reusable Node.js audio pipeline scripts
│   ├── generate-sfx.mjs                      # Procedural WAV → MP3 SFX & ambience generator
│   └── tts.mjs                               # Edge TTS synthesis, -16 LUFS normalization & word timing
├── src/                                      # Remotion TypeScript/React codebase
│   ├── components/
│   │   └── PillCaptions.tsx                  # Word-synced pill captions (#FFA500 active highlight)
│   ├── engine/                               # Reusable cinematography & atmosphere primitives
│   │   ├── CameraRig.tsx                     # Pan, zoom, tilt, handheld drift, impact shake, letterbox
│   │   ├── LightingOverlay.tsx               # 9-mood color grade, shafts, tungsten swing, aura, grain
│   │   ├── WeatherParticles.tsx              # 3-depth parallax rain, ripples, dust, sparks, embers
│   │   └── types.ts                          # Shared SceneProps, TimedWord, and engine interfaces
│   ├── stories/                              # Each story lives in src/stories/<slug>/ (.gitkeep)
│   ├── utils/
│   │   └── fonts.ts                          # Google Fonts helper (Poppins EN, Hind Siliguri BN)
│   ├── Root.tsx                              # Composition registry
│   ├── StoryVideo.tsx                        # Starter placeholder composition
│   └── index.ts                              # Remotion entry point (registerRoot)
├── .gitignore                                # Ignores node_modules/, out/, build/, .remotion/
├── AGENTS.md                                 # Agent entry-point checklist & guardrails
├── README.md                                 # Human quick-start overview
├── package.json / package-lock.json          # Pinned Remotion & React dependencies
├── remotion.config.ts                        # Remotion CLI/bundler configuration
├── skills-lock.json                          # Exact installed Remotion skill versions
└── tsconfig.json                             # TypeScript compiler configuration
```

### Per-Story Subfolder Layout (`src/stories/<slug>/`)
When building a new story, organize all story-specific files cleanly inside `src/stories/<slug>/`:
- `data/` — `story_foundation.json`, `story_plan.json`, `<slug>.<lang>.json`, `<slug>.<lang>.words.json`
- `characters/` — One reusable rigged `<g>` component per recurring character
- `environments/` — One reusable 6-layer parallax `<AbsoluteFill>` stage per recurring location
- `scenes/` — `Scene01.tsx` .. `SceneN.tsx` (each composed of 4–7 `<Sequence>` shots)
- `<StoryTitle>.tsx` — Master timeline combining all scenes, 4-track audio mix, and `<PillCaptions />`

> **`.gitkeep` note:** Empty folders (`current_project/scripts/`, `current_project/references_for_current_project/`, `public/audio/`, `src/stories/`) contain a 0-byte `.gitkeep` file solely so Git preserves them when the repo is cloned.
