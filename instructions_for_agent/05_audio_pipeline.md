# 05 — Single-Narrator Audio, Word Timestamps & SFX Pipeline

## Human Summary
> Explains how voiceover narration, word-level caption timing, background music ducking, ambient loops, and procedural sound effects are generated for free using Edge TTS, FFmpeg, and Node.js, then mixed as 4 tracks inside Remotion.

---

## For Agents

### 1. Core Stack (Free, Zero API Keys, 100% Scriptable)
- **Narration + Word Timestamps:** `@andresaya/edge-tts` (Node.js)
  - Single narrator voice per language; returns MP3 audio + exact `wordBoundaries` (`100ns` ticks → divide by `1e7` for seconds).
  - Space requests by `~1.2s` and retry HTTP `429` with backoff.
- **Stitching, Probing & Mastering:** `ffmpeg` + `ffprobe` (on `PATH`).
- **Punctuation Recovery:** Re-align `wordBoundaries` onto the original script text so `. , ? ! : — ।` always appear in captions.
- **Procedural SFX & Ambience:** Node.js `44.1kHz` stereo PCM WAV → `ffmpeg` MP3 (`scripts/generate-sfx.mjs`), plus optional CC0 organic foley.

### 2. Default Narrator Voice Config (`scripts/tts.mjs`)
```json
{
  "en": { "voice": "en-US-BrianNeural",   "rate": "+0%", "pitch": "+0Hz" },
  "bn": { "voice": "bn-BD-PradeepNeural", "rate": "+0%", "pitch": "+0Hz" }
}
```

### 3. Per-Scene Audio Schema (`src/stories/<slug>/data/<slug>.<lang>.json`)
```json
{
  "id": "scene_01",
  "music": "warm_story.mp3",
  "ambience": "rain_soft.mp3",
  "text": "The rain hammered against the wooden shutters as evening settled over the village.",
  "pauseAfter": 0.45,
  "sfx": [
    { "file": "foley/thunder_distant.mp3", "atPct": 0.15, "volume": 0.30 },
    { "file": "foley/gate_creak.mp3",      "atPct": 0.72, "volume": 0.35 }
  ]
}
```

**Pipeline Outputs per Language:**
- `public/audio/<slug>/<slug>.<lang>.mp3` — single stitched master narration (`-16 LUFS`)
- `src/stories/<slug>/data/<slug>.<lang>.words.json` — `[{ "word", "start", "end" }]` with restored punctuation
- Exact `start`, `end`, and `durationInFrames` written back onto every scene via `ffprobe`

### 4. Four-Track Mixing Spec (in Remotion)

| Track | Source | Volume | Mixing Rules |
| :--- | :--- | :--- | :--- |
| **1. Narration** | Master stitched MP3 | `1.00` | Normalized to `-16 LUFS` (`loudnorm`) |
| **2. Scene Ambience** | Looped environment bed | `0.06 – 0.10` | Rain, wind, night crickets, room tone |
| **3. Music Bed** | Looped mood track | `0.20 – 0.24` intro/outro<br>`0.08 – 0.12` under speech | Crossfade `20–30` frames on mood shifts |
| **4. Punctual SFX & Foley** | Per-scene `<Sequence>` | `0.22 – 0.38` | Synced via `Math.round(atPct * durationInFrames)` |

### 5. Asset Folder Layout (`public/audio/`)
- `<slug>/<slug>.<lang>.mp3` — Master narration
- `music/` — 2–4 loopable mood tracks
- `sfx/transitions/` — `whoosh`, `soft_swipe`, `riser`, `sub_drop`
- `sfx/stingers/` — `discovery_bloom`, `tension_hit`, `glass_shatter`, `fire_spark`
- `sfx/foley/` — `footsteps`, `door_creak`, `thunder`, `water`, `birds`
- `sfx/ambience/` — `rain_loop`, `night_crickets`, `room_tone`

### 6. Execution Order
1. Write `src/stories/<slug>/data/<slug>.<lang>.json` with per-scene narration, `music`, `ambience`, and `sfx[]`.
2. Run `node scripts/tts.mjs <slug> <lang>` *(e.g., `node scripts/tts.mjs my-story en`)* — synthesizes per scene → probes exact durations → stitches + `-16 LUFS` loudnorm → exports `<slug>.<lang>.words.json` and syncs timing back into `story_plan.json`.
3. Run `node scripts/generate-sfx.mjs` for procedural SFX/ambience + add any CC0 foley/music beds.
4. Wire the 4-track mix and `<PillCaptions />` in the story's master timeline composition.
