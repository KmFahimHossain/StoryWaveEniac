# 04 — Master Visual Style Guide (Cinematic 2D Geometric Storybook)

## Human Summary
> The complete visual guide defining how characters, backgrounds, lighting, weather, cameras, and captions look in this repository—backed by 7 curated reference images in `visual_references/` so future agents can reproduce this exact cinematic 2D style consistently.

---

## For Agents

### Built-In Visual Reference Gallery (`instructions_for_agent/visual_references/`)
| File | What to Reference (Ignore Any Unrelated Text Inside Character Refs) |
|---|---|
| `visual_references/char_style_01_front_proportions_and_limbs.jpg` | Front-facing character proportions, oval head, round glasses, collar/buttons, articulated capsule arms & round hands |
| `visual_references/char_style_02_profile_and_lighting.jpg` | Profile character silhouette, curved nose, elder vs. youth styling, warm radial light rays |
| `visual_references/scene_ref_01_asymmetric_isolation_bus_stop.png` | **Archetype A:** Asymmetric crowd vs. solo protagonist, warm lantern anchor, wet curb puddles, upper-left title |
| `visual_references/scene_ref_02_rainy_landmark_single_lamp.png` | **Archetype B:** Weathered architectural landmark (rebar, scaffolding), wind-bent palms, single streetlamp + puddle glow |
| `visual_references/scene_ref_03_noir_shadow_projection_blinds.png` | **Archetype C:** Film-noir shadow projection on vertical curtain beam, Venetian blind light stripes, interior motes |
| `visual_references/scene_ref_04_curtain_aperture_dawn_mist.png` | **Archetype D:** Symmetrical patterned curtain aperture, geometric iron window grille, drifting translucent dawn mist |
| `visual_references/scene_ref_05_damaged_courtyard_vehicle_headlight.png` | **Archetype E:** Geometric vehicle with volumetric headlight cone, storytelling blast damage, foreground vertical framing bars |

---

## 1. Visual Identity & Aesthetic Philosophy

### The Signature Style: *"Cinematic Dark-Outlined Geometric Storybook"*
Our visual language fuses two distinct traditions into one cohesive, instantly recognizable look:

1. **Clean, Dark-Outlined Geometric 2D Characters (Foreground Clarity):**
   - Characters are constructed from crisp, approachable geometric primitives—smooth ovals, rounded capsules, clean trapezoids, and uniform warm-charcoal ink outlines (`#1E1815`).
   - Facial features are expressive yet minimalist: clean oval sclera, crisp dark pupils, expressive curved eyebrows, simple curved noses, and clean line/viseme mouths.
   - Surfaces use **flat color blocks with subtle 2-stop vertical/directional gradients** and **1-level cel shadows**—never muddy airbrushing or glossy plastic gradients.
2. **Atmospheric, Film-Graded Multi-Layer Environments (Cinematic Depth):**
   - Backgrounds are **never** flat vector wallpapers. Every location is a **6-layer parallax theatrical stage** with moody sky gradients, atmospheric haze, architectural storytelling (damp plaster, corrugated tin, brick, window panes, puddles), foreground dark silhouettes, drifting weather, volumetric light shafts, subtle 35mm film grain, and cinema vignettes.
   - The contrast between **clean, readable geometric characters** and **rich, moody atmospheric lighting** makes every frame look like an indie animated feature film while staying 100% procedural in SVG/React.

### Core Visual Rules (DOs and DON'Ts)
| DO | DON'T |
|---|---|
| Use warm dark charcoal (`#1E1815` / `#1B1E21`) for all outlines | Never use pure `#000000` outlines or harsh `#FFFFFF` fills |
| Keep characters readable with clean silhouettes & grounded contact shadows | Never draw 5-finger spaghetti hands, hyper-detailed anime eyes, or photorealistic anatomy |
| Contrast cool/desaturated environments with warm amber/gold focal light (`#E7A846` / `#F2B857`) | Never use neon, oversaturated rainbow palettes, or clashing primary colors |
| Give every environment 6 parallax layers + overscan bleed (`-420` to `2340`) | Never place characters on a flat single-color `<rect>` background |
| Drive every single micro-motion (breathing, blinks, rain, light flicker, camera drift) from `useCurrentFrame()` | Never use CSS `transition`, CSS `@keyframes`, `Math.random()`, or static frozen shots |
| Prefix all SVG `<defs>` IDs with React's `useId()` | Never hardcode duplicate `<linearGradient id="bg">` across components (causes invisible/broken fills!) |

---

## 2. Canvas, Safe Zones & Spatial Coordinate System

All compositions default to **`1920 × 1080` (`16:9`) @ `30 fps`** (for `9:16` vertical shorts, adapt the safe zones proportionally while keeping the exact same stroke ratios and character geometry).

```text
y = 0     ┌───────────────────────────────────────────────────────────┐
          │  TOP LETTERBOX BAR (optional cinema mode: 46px, #040609)  │
y = 46    ├───────────────────────────────────────────────────────────┤
          │  TITLE / SKY / ATMOSPHERE ZONE (y: 46 .. 380)             │
          │  • Opening titles: x = 100, y = 68..135 (top-left)        │
          │  • Sky gradients, drifting clouds, ceiling fixtures       │
y = 380   ├───────────────────────────────────────────────────────────┤
          │  MID-GROUND ARCHITECTURE & HORIZON (y: 340 .. 780)        │
          │  • Buildings, windows, interiors, trees, street stalls    │
y = 440   ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┤
          │  PRIMARY CHARACTER ACTION PLANE (y: 440 .. 870)           │
          │  • Standing character feet anchor: y = 780 .. 845         │
          │  • Seated character hip/bench plane: y = 660 .. 760       │
          │  • Close-up face center: x = 960, y = 460..510            │
y = 780   ├───────────────────────────────────────────────────────────┤
          │  GROUND / FLOOR / ROAD & PUDDLE PLANE (y: 780 .. 1080)    │
          │  • Curb / sidewalk: y = 780 .. 844                        │
          │  • Wet asphalt / floor reflections / puddle ripples       │
y = 890   ├═══════════════════════════════════════════════════════════┤
          │  CAPTION SAFE ZONE (y: 890 .. 1080 — bottom 190px)        │
          │  • PillCaptions sit at bottom: 42px (y ≈ 945 .. 1038)     │
          │  • NEVER place crucial faces, eyes, or props below y=880  │
y = 1034  ├───────────────────────────────────────────────────────────┤
          │  BOTTOM LETTERBOX BAR (optional: 46px, #040609)           │
y = 1080  └───────────────────────────────────────────────────────────┘
```

### Horizontal Staging & Rule of Thirds (`x: 0 .. 1920`)
- **Left Third Anchor:** `x ≈ 420 .. 640`
- **Center Anchor:** `x = 960` (reserved for solo close-ups, confrontations, symmetry, and climax beats)
- **Right Third Anchor:** `x ≈ 1280 .. 1560`
- **Safe Horizontal Margins:** Keep primary speaking characters between `x = 220` and `x = 1700` so camera pans (`±60px`), zoom-ins (`1.0 → 1.18`), and handheld drift never clip a character's head or hand.
- **Overscan Bleed (CRITICAL for Environments):** Every environment's background, ground, and skyline layers MUST extend from **`x = -420` to `x = 2340`** (`width = 2760`) and **`y = -120` to `y = 1200`** so aggressive pans, Dutch tilts (`±4°`), and impact shakes NEVER expose blank edges.

### Multi-Ratio Safe-Zone Reference (`16:9`, `9:16`, `1:1`)
When `current_project/project_details.txt` specifies a vertical or square ratio, keep the same character proportions and stroke weights while adapting layout bands to these coordinates:

| Aspect Ratio | Canvas (`W × H`) | Center `X` | Ground / Feet Anchor `Y` | Action Safe Band `Y` | Caption Safe Zone `Y` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`16:9` (Default)** | `1920 × 1080` | `960` | `780 .. 845` | `80 .. 880` | `890 .. 1080` (bottom `190px`) |
| **`9:16` (Shorts/Reels)** | `1080 × 1920` | `540` | `1320 .. 1440` | `260 .. 1480` | `1500 .. 1760` (keep above platform UI) |
| **`1:1` (Square)** | `1080 × 1080` | `540` | `780 .. 845` | `80 .. 870` | `880 .. 1080` (bottom `200px`) |

---

## 3. Master Line-Art, Stroke & Shading Grammar

### Unified Ink Colors
- **Characters & Foreground Props:** `#1E1815` (warm dark espresso-charcoal — harmonizes with warm skin tones and earth-toned clothing)
- **Architectural & Environmental Structures:** `#1B1E21` (cool dark slate-charcoal — harmonizes with overcast/night/interior backdrops)
- **Far Background & Distant Silhouettes:** **NO strokes** (pure flat atmospheric fills so distant shapes recede cleanly behind foreground characters).

### Exact 4-Tier Stroke Weight Hierarchy (at `scale = 1.0` on `1920×1080`)
Every character rig and hero prop MUST define and use these exact stroke constants:
```ts
const STROKE = {
  main: 2.8,      // Outer silhouette: head, torso, limbs, coat, shoes, hats, props
  medium: 2.3,    // Secondary structure: collars, cuffs, pockets, eyebrows, mouths, glasses
  fine: 1.8,      // Inner details: button plackets, folds, eyelid creases, inner hood rim
  delicate: 1.3,  // Micro-details: stitching, shirt seams, knuckle lines, spectacles shine
} as const;
```
- **Always set:** `strokeLinejoin="round"` and `strokeLinecap="round"` on all organic/character paths so joints never spike or miter awkwardly.

### Shading & Rim-Light Rules
1. **Soft 2-Stop Directional Gradients:** Rather than flat fills, clothing and large architectural forms use a subtle `<linearGradient>` shifting from a **+12% highlight** on the key-light side to a **-15% shadow** on the opposite side.
2. **1-Level Cel Shadow Shapes:** Add clean, low-opacity (`0.22–0.35`) shadow crescents under the chin, inside hoods, along the underside of sleeves, and under collars.
3. **Directional Rim-Light Arcs:** Every character rig accepts `rimLightColor?: string`. When set (e.g., `#E7A846` warm tungsten, `#9AB4C7` cold rain, `#F06430` firelight), draw a thin `2.2–2.6px` stroke arc (`opacity: 0.48–0.58`, `strokeLinecap="round"`) along the top/key-light edge of the head, hair/hood, and leading shoulder. This instantly locks 2D characters into any lighting mood.
4. **Grounded Contact Shadows:** Every standing or seated character MUST render an elliptical contact shadow directly beneath their feet at local `(0, 0)`:
   ```tsx
   <ellipse cx={0} cy={4} rx={44} ry={10} fill="#0A0E12" opacity={0.38} />
   ```

---

## 4. Complete Character Design & Anatomy Specification (Zero-Reference Blueprint)

Use these exact geometric rules and coordinates to construct any recurring character so all cast members look like they belong to the same animated film.

### 4.1 Coordinate Origin & Proportions
- **Local Origin `(0, 0)` = Ground Contact Point (Between the Feet).**
  - Placing `(0, 0)` at the feet makes staging trivial: setting `x={1280} y={830}` puts the character's shoes squarely on the sidewalk curb at `y = 830` regardless of `scale`!
- **Total Standing Height at `scale = 1.0`:** **`~320px` to `360px`** (extends from `y = 0` at soles of shoes up to `y ≈ -340` at crown of head).
  - Tall/imposing characters (soldiers, authority figures): `~365–385px` (wider shoulders, longer legs).
  - Standard adults: `~325–345px`.
  - Elderly / hunched characters: `~295–315px` (slight forward torso lean).
  - Children: `~190–230px` (slightly larger head-to-body ratio `~1:3.0`).
- **Head-to-Body Ratio (Adults):** **`~1 : 3.6` to `1 : 3.9`**
  - Head height ≈ `94px` (`ry = 47`), total height ≈ `340px`. This slightly enlarged head makes facial expressions and emotions effortlessly readable even in wide establishing shots!

### 4.2 Vertical Anatomy Breakdown (Local Coordinates, Origin at Feet `y = 0`)
| Body Part | Local `y` Range | Geometry & Dimensions |
|---|---|---|
| **Shoes / Feet** | `y: -18 .. 0` | Two grounded rounded-rectangle capsules (`width: 34, height: 16, rx: 8`), spaced at `x: -22` and `x: +22`, dark charcoal `#1B1918` with subtle upper highlight strip `#34312E`. |
| **Legs / Trousers** | `y: -128 .. -14` | Two straight or slightly tapered vertical capsules (`width: 24..28` each, `rx: 8`). Include a subtle horizontal knee-crease line at `y ≈ -70` (`strokeWidth: 1.6`, `opacity: 0.45`). |
| **Torso / Shirt / Coat** | `y: -242 .. -118` | Clean rounded trapezoid or gently flared A-line silhouette: shoulders `width ≈ 88..104px`, hem `width ≈ 96..118px` (wider for coats/jackets, e.g., `126px` hem flare for an oversized raincoat). |
| **Collar & Placket** | `y: -242 .. -122` | Crisp white or matching V-notch / pointed shirt collar at neck (`y ≈ -240`), vertical center placket (`strokeWidth: 1.8`), 3–4 minimal circular buttons (`r: 2.3..2.8`), optional chest pocket (`20×22`, `rx: 3`) or hip pockets. |
| **Neck** | `y: -258 .. -236` | Short rounded cylinder (`width: 22..26, height: 22, rx: 8`), filled with `skinShadow` (`#825233`) to create natural head separation. |
| **Head** | `y: -348 .. -254` | Smooth vertical oval centered at `(0, -301)` with **`rx = 41, ry = 47`**. |
| **Arms (Capsule Rig)** | Shoulder at `(±46, -228)` | **Signature Articulated Capsule Style:** Upper arm = rounded capsule (`width: 20..24, length: 54..60, rx: 10`), Forearm = rounded capsule (`width: 18..22, length: 50..56, rx: 9`) pivoted at elbow, Hand = clean circular mitten (`r: 9.5..11.5`, `skinBase`, `stroke: #1E1815`, `strokeWidth: 2.6`) — **never draw 5 individual fingers**. |

### 4.3 Head & Facial Feature Geometry (Relative to Head Center `cx = 0, cy = 0`)
- **Ears:** Ellipses at `cx = ±41, cy = +3`, `rx = 7.5, ry = 10.5`, `fill: skinBase`, `stroke: #1E1815`, `strokeWidth: 2.8`. (Hide far ear in `three_quarter` and `profile` views.)
- **Hair:** Clean, sculptural dome/cap silhouette sitting over the top third of the head (`y: -52 .. -16`), with a crisp hairline (straight bangs, gentle side-part curve, or receding elder crown with white/grey temples). Add 1 subtle curved sheen arc (`stroke: #352F2B`, `opacity: 0.45`)—never draw individual hair strands.
- **Eyes (Centered at `y = -3`):**
  - Front view: `leftEyeX = -16`, `rightEyeX = +16`.
  - Three-quarter view: shift all facial features by `featureShiftX = +7.5` (`leftEyeX = -8.5`, `rightEyeX = +23.5`).
  - Profile view: single eye at `x = +23, y = -3`.
  - **Sclera:** Crisp oval `rx = 8.0, ry = 7.4` (modulate `ry` by expression: `9.2` astonished, `6.0` intense/stoic, `0` closed/transcendent; multiply by `1 - blink`). Fill `#FCFBF7`, stroke `#1E1815`, `strokeWidth: 2.0`.
  - **Pupil:** Solid dark circle `r = 3.2` (`2.4` when terrified/astonished), fill `#161312`, plus a tiny `r = 1.1` white specular catchlight offset `(-1.2, -1.2)`.
- **Eyebrows (`y = -18` to `-22`):** Thick, expressive rounded strokes (`strokeWidth: 3.0..3.4`, `strokeLinecap: "round"`). Drive emotion cleanly by tilting `outerY` vs `innerY`:
  - `neutral`: `outerY: -17, innerY: -18.5`
  - `worried / uneasy`: `outerY: -14, innerY: -22` (angled up in center)
  - `angry / intense`: `outerY: -18, innerY: -12` (angled down in center)
  - `astonished / radiant`: `outerY: -22, innerY: -24` (raised high)
- **Spectacles (Optional Character Trait):** Two crisp circular lenses (`r = 13.5`) centered over eyes, `fill: "rgba(255, 255, 255, 0.14)"`, `stroke: #26201D`, `strokeWidth: 2.4`, connected by a curved bridge arc + short horizontal temple arms to the ears. Add a tiny diagonal white lens glint (`opacity: 0.35`).
- **Nose (`y = +2 .. +12`):** Minimalist L/C-curve (`M 0 -1 Q 4 7 -1 11`), `fill: "none"`, `stroke: #1E1815`, `strokeWidth: 2.1`, `strokeLinecap: "round"`. In `profile` view, extend a clean rounded nose bump from the face silhouette.
- **Mouth (`y = +22 .. +26`):**
  - Closed states: clean quadratic Bezier (`M -9 23 Q 0 26 9 23` for gentle smile; inverted curve for frown; flat line for stoic silence).
  - Talking / open states: rounded D-shape or oval filled with `mouthInner` (`#4D2622`), optional white upper teeth bar (`#FAF8F2`), and curved tongue arc (`#A8524A`), vertically scaled by `talkOpen` (`0..1`).
- **Facial Hair (Optional):** Clean geometric moustache (rounded bowtie/chevron shape, `#1D1917` or `#C9C5BE` for elders) or simple chin beard cap following the jaw oval.

### 4.4 Multi-View System (Every Hero Character MUST Support 5 Views)
```ts
export type CharacterView =
  | "front"            // Full frontal symmetry (establishing, direct confrontation)
  | "three_quarter"    // Default storytelling angle (facial features shifted +7.5px)
  | "profile"          // Pure side view (walking, bus boarding, two-shot dialogue)
  | "closeup_face"     // Large bust/face framing for high-emotion beats (scale ~2.4x–3.2x)
  | "back_silhouette"; // Rear view (over-the-shoulder, walking away, dramatic reveals)
```

### 4.5 Mandatory Character Component Contract & SVG Nesting Rule
> **CRITICAL ENGINEERING RULE:** Every Character Rig component MUST return an SVG **`<g>`** element (NOT `<svg>` and NOT `<div>`).
> - **Why:** Characters are rendered directly inside an Environment's Layer 3 `<svg>` (between mid-ground architecture and foreground silhouettes) so they inherit exact `1920×1080` coordinates, parallax depth, and foreground occlusions!
> - **Danger:** Rendering a `<g>` character directly inside an HTML `<div>` (such as `<CameraRig>` without an `<svg>` wrapper) makes the character **completely invisible** in Chromium! Whenever a close-up or standalone shot has no Environment wrapper, ALWAYS wrap the character in `<svg width={1920} height={1080} viewBox="0 0 1920 1080">`.

Standard Props Interface for every recurring Character Rig:
```ts
export interface BaseCharacterProps {
  x?: number;                  // Ground contact X in 1920x1080 space
  y?: number;                  // Ground contact Y in 1920x1080 space
  scale?: number;              // 1.0 = standard full-body (~340px tall)
  facing?: "left" | "right";   // Flips via scale(-1, 1) around local x=0
  view?: CharacterView;
  pose?: string;               // Character-specific union of story poses
  expression?: string;         // Character-specific union of expressions
  props?: string[];            // Optional handheld/worn props (umbrella, coat, tray, etc.)
  isTalking?: boolean;         // Drives deterministic mouth viseme animation
  rimLightColor?: string;      // Optional scene-matched rim light hex
  seed?: string;               // Deterministic seed for blink/breath/tremor
}
```

---

## 5. Procedural Character Life & Secondary Motion Formulas

A static vector character immediately feels cheap. Every character rig MUST compute continuous, deterministic life directly from `useCurrentFrame()` and `useVideoConfig()`:

### 5.1 Organic Breathing (Always Active)
```ts
const t = frame / Math.max(1, fps);
const breath = Math.sin(t * 2.15 + random(`${seed}-b`) * 6.28);
const torsoShiftY = breath * 1.4;      // Subtle vertical chest rise
const shoulderLift = breath * 1.1;     // Subtle shoulder lift
```

### 5.2 Natural Blinking (Every ~3.6 Seconds with Deterministic Jitter)
```ts
const computeBlinkAmount = (frame: number, fps: number, seed: string): number => {
  const safeFps = Math.max(1, fps);
  const cycleFrames = Math.round(safeFps * 3.6);
  const cycleIndex = Math.floor(frame / cycleFrames);
  const localFrame = frame % cycleFrames;
  const jitter = Math.floor(random(`${seed}-blink-${cycleIndex}`) * Math.round(safeFps * 1.1));
  const blinkStart = Math.round(safeFps * 1.6) + jitter;
  const blinkHalf = Math.max(2, Math.round(safeFps * 0.085)); // ~2.5 frames each way
  const dist = Math.abs(localFrame - blinkStart);
  if (dist > blinkHalf) return 0;
  return interpolate(dist, [0, blinkHalf], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};
```

### 5.3 Procedural Dialogue Lip-Sync (`isTalking`)
```ts
const computeTalkOpen = (frame: number, fps: number, seed: string, isTalking: boolean): number => {
  if (!isTalking) return 0;
  const t = frame / Math.max(1, fps);
  const waveA = Math.sin(t * 14.5) * 0.5 + 0.5;
  const waveB = Math.sin(t * 23.2 + 1.3) * 0.5 + 0.5;
  const n = noise2D(`${seed}-talk`, t * 5.2, 0.7) * 0.5 + 0.5;
  return Math.max(0, Math.min(1, waveA * 0.45 + waveB * 0.25 + n * 0.3));
};
```

### 5.4 Emotional Tremor / Shivering (`trembleIntensity: 0..1`)
```ts
const trembleFreq = interpolate(tremble, [0, 1], [11, 28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const trembleAmp  = interpolate(tremble, [0, 1], [0, 5.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const trembleX    = noise2D(`${seed}-tx`, t * trembleFreq, 0.2) * trembleAmp;
const trembleY    = noise2D(`${seed}-ty`, t * trembleFreq, 1.9) * trembleAmp * 0.65;
const trembleRot  = noise2D(`${seed}-tr`, t * trembleFreq, 3.4) * tremble * 2.4;
```

### 5.5 Secondary Motion Checklist
- **Walk Cycle:** Sinusoidal stride (`Math.sin(t * 6.5)`): opposing upper/lower leg angles (`±24°`), opposing arm swing (`∓18°`), double-frequency vertical head/torso bob (`Math.abs(Math.sin(t * 6.5)) * -5px`).
- **Cloth & Hair Sway:** Coat hems, scarves, umbrellas, and loose garments sway gently with `noise2D` or `Math.sin(t * 2.4)`.
- **Surface Rain Beads:** On wet exteriors, animate 3–6 tiny translucent beads (`#D4E8F0`, `length: 5–9px`) sliding down hoods, coats, and umbrella rims with staggered phases.

---

## 6. Color Theory, Skin Tones & Emotional Color-Script

### 6.1 The Golden Contrast Principle
The secret to making 2D vector animation look **expensive and cinematic** is **value & temperature discipline**:
- **Environments** stay **muted, desaturated, and slightly darker** (saturation `12%–30%`, lightness `15%–45%`) so characters pop effortlessly.
- **Characters** use **natural, grounded earth/fabric tones** (medium saturation `25%–45%`).
- **Emotional / Story Focal Points** (a lantern, a glowing hood, headlights, sunset rim, active caption word) use **warm golden amber** (`#D9993E`, `#E7A846`, `#F2B857`, `#FDE68A`, `#FFA500`).

### 6.2 Naturalistic Skin Tone Palette (Warm Storybook Tones)
Provide variety across cast members while keeping unified saturation:
| Tone | Base (`skinBase`) | Highlight (`skinHighlight`) | Shadow (`skinShadow`) |
|---|---|---|---|
| **Warm Medium** | `#A26B46` | `#B77E58` | `#825233` |
| **Light Warm** | `#C49068` | `#D7A782` | `#9F6F4C` |
| **Golden Tan** | `#B37C56` | `#C8926C` | `#8E5E3E` |
| **Deep Warm Brown** | `#7E4F32` | `#946142` | `#613B24` |

### 6.3 Signature Fabric & Material Palette
- **Muted Teal Shirt:** `#3B6665` (hi `#4E8280`, sh `#294A49`)
- **Off-White / Cream Cotton:** `#E4DFD2` (hi `#F2EFE6`, sh `#C6BFA9`)
- **Warm Ochre / Mustard:** `#C4924A` (hi `#D8A862`, sh `#966C32`)
- **Earth-Olive Coat / Khaki:** `#666B4B` (hi `#878D66`, sh `#434831`)
- **Terracotta / Vintage Bus Red:** `#8E2C28` (hi `#AD3E39`, sh `#631B18`)
- **Deep Slate Trousers:** `#293340` (hi `#394657`, sh `#1B222C`)
- **Damp Brick / Plaster:** `#5A3D36` / `#6C6D64`
- **Wet Asphalt / Shadow Ground:** `#182026` / `#1E262C` (puddle reflection `#4E6370`)

### 6.4 Master 9-Mood Emotional Color-Script (`LightingOverlay`)
Map every scene to one of these tested, film-graded lighting moods (or author new ones following the same opacity ranges: `washOpacity: 0.20–0.36`, `shaftOpacity: 0.10–0.22`, `rimOpacity: 0.08–0.16`):

| Mood ID | Story Emotion | `topWash` | `bottomWash` | `vignetteEdge` | `shaftColor` | `rimTint` | Special FX |
|---|---|---|---|---|---|---|---|
| `cold_monsoon_overcast` | Gloomy rain, isolation, morning | `#1D3244` | `#4A6475` | `#091118` | `#9AB4C7` | `#6C8DA3` | — |
| `warm_raincoat_glow` | Inner warmth, memory, comfort | `#233645` | `#C98B38` | `#0D131A` | `#F2B857` | `#E7A846` | Radial amber aura |
| `crackdown_night` | Danger, fire, curfew dread | `#160B10` | `#5E1F1D` | `#050204` | `#E0522B` | `#F06430` | Firelight flicker |
| `smoky_dawn` | Aftermath, solemn quiet, haze | `#2E283D` | `#C28A78` | `#110F18` | `#E6B698` | `#D9A48B` | — |
| `checkpoint_glare` | Interrogation, tension, headlights | `#142029` | `#2D393A` | `#060A0E` | `#F5BE4F` | `#E8B04A` | Sweeping headlight cone |
| `stark_tungsten_wait` | Claustrophobic interior, suspense | `#121818` | `#2B322C` | `#060808` | `#F0B64D` | `#D9A043` | Swinging tungsten bulb |
| `dutch_angle_storm` | Panic, chaos, psychological stress | `#0D151E` | `#263645` | `#040609` | `#8DB0C9` | `#E8A642` | Heavy vignette + tilt |
| `chemistry_monsoon_flashback` | Nostalgia, memory, sepia-teal | `#1C3F3B` | `#4A7A72` | `#0B1B19` | `#B7DED6` | `#E2B857` | Soft teal haze |
| `transcendent_rain` | Triumph, revelation, emotional climax | `#1E3547` | `#E8A63C` | `#080E14` | `#FDE68A` | `#F5B041` | Golden sky bloom |

---

## 7. The Six-Layer Parallax Environment Architecture

Every recurring location (`src/stories/<slug>/environments/<LocationName>.tsx`) MUST be built as a single `<AbsoluteFill>` containing one master `<svg width="1920" height="1080" viewBox="0 0 1920 1080">` divided into **6 explicit depth layers**, driven by `cameraOffsetX` and `cameraOffsetY` props:

| Layer | Name | Parallax Multiplier | Contents & Styling Rules |
|---|---|---|---|
| **Layer 0** | **Sky & Backdrop** | `0.08x` | Vertical 3-stop sky gradient (`skyTop → skyMid → skyBottom`), drifting soft cloud bands (wrapping modulo `2560px`), distant moon/sun, or subtle periodic distant lightning flash (`opacity: 0..0.28`). **No strokes.** |
| **Layer 1** | **Far Background** | `0.25x` | Distant city skyline, water towers, minarets, hills, power poles, swaying treetops (`noise2D`). Flat atmospheric silhouettes (`opacity: 0.85–0.92`) blended with horizon haze. **No strokes.** |
| **Layer 2** | **Mid-Ground Stage** | `0.65x` | Main buildings, shop shutters, bus shelters, interior walls, windows, desks, bookshelves, tea stalls with warm hanging lanterns. Clean `#1B1E21` outlines (`strokeWidth: 2.0–2.4`), damp/weathering patches, soft interior glows. |
| **Layer 3** | **Ground & Action Plane** | `1.00x` | Sidewalk curb, wet asphalt/floor planks, elliptical puddle reflections (`opacity: 0.42`), expanding puddle ripples, interactive vehicles/furniture, and **`{children}`** (where all Character Rigs mount!). |
| **Layer 4** | **Foreground Depth Framing** | `1.35x` | Dark, out-of-edge framing silhouettes at far left/right corners (`x < 120` or `x > 1800`): foreground umbrella domes, window frames, hanging leaves, shoulder silhouettes, railings (`opacity: 0.86–0.92`, `pointerEvents: "none"`). Creates instant 3D camera parallax! |
| **Layer 5** | **Local Atmosphere FX** | `1.00x` | Low-lying drifting ground mist gradient (`y: 560..1080`), local rain streaks, or localized headlight/lantern glow blooms (`pointerEvents: "none"`). |

### Standard Environment Props Interface
```ts
export interface BaseEnvironmentProps {
  cameraOffsetX?: number; // Drives parallax across Layers 0..4
  cameraOffsetY?: number;
  rainIntensity?: number; // 0..1.5 (for exteriors or windowed interiors)
  children?: React.ReactNode; // Mounted inside Layer 3 <g>
}
```

---

## 8. Virtual Camera Grammar & Cinematic Shot Language (`CameraRig`)

Never hold a static wide shot for more than 4–6 seconds. Every 18–25 second scene should be edited into **4 to 7 distinct shots** (using `<Sequence from={...} durationInFrames={...}>`), alternating shot scales:
- **Establishing Wide** (`zoom: 1.0 → 1.05`, `letterbox: true` on Act openers)
- **Medium Two-Shot / Group** (`zoom: 1.06 → 1.12`, gentle lateral pan `panFromX: -25, panToX: 25`)
- **Over-the-Shoulder** (foreground `back_silhouette` character at `scale: 1.35`, speaking character at `scale: 0.95`)
- **Emotional Close-Up** (`view="closeup_face"`, slow push-in `zoom: 1.0 → 1.08`, subtle handheld drift)
- **Insert / Detail Shot** (raindrops on a hood, hands gripping a railing, a ticking clock, a teacup)

### Exact `CameraRig` Motion Math
1. **Smooth Motion Curves:** Always interpolate `zoom`, `panX`, `panY`, and `tiltDeg` through `Easing.inOut(Easing.cubic)` with `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }`.
2. **Deterministic Multi-Frequency Handheld Drift (`handheldIntensity: 0..1`):**
   - Combine a **slow breathing wave** (`noise2D` at `0.42 Hz`, `±7.5px X / ±5.5px Y`) + a **fine nervous tremor** (`2.15 Hz`, `±2.4px X / ±1.9px Y`) + subtle roll (`0.55 Hz`, `±0.48°`) + micro zoom breath (`0.31 Hz`, `±0.004`).
   - Recommended presets:
     - Calm / contemplative: `0.0 – 0.12`
     - Walking / dialogue: `0.15 – 0.28`
     - Tension / confrontation / storm: `0.35 – 0.65`
3. **Damped Impact Shake (`impactShakeAtFrame`, `impactShakeStrength`):**
   - Triggers over `22 frames` with exponential decay `Math.exp(-elapsed * 0.19)` blended with high-frequency `noise2D` + `cos/sin` impulse for X, Y (`0.82x`), and rotation (`0.095x`). Perfect for thunderclaps, bus brakes, slamming doors, or physical impacts.
4. **Cinema Letterbox Bars:** Optional `46px` top and bottom `#040609` bars with soft `0 4px 16px rgba(0,0,0,0.55)` drop shadow for dramatic openings, flashbacks, and climaxes.

---

## 9. Atmospheric Lighting, Volumetric Cones & Film Grain (`LightingOverlay`)

Every shot ends with `<LightingOverlay />` placed above the Environment and Weather layers to unify the entire frame in a single cinematic grade:

1. **Vertical Color-Script Wash:** 3-stop `<linearGradient>` (`0%` `topWash` → `58%` `topWash * 0.35` → `100%` `bottomWash * 0.9`).
2. **Diagonal Atmospheric Light Shafts:** Semi-transparent angled polygon (`points="-120,0 620,0 1180,1080 240,1080"`) filled with a diagonal `shaftColor` gradient (`opacity: 0.10..0.22`). For checkpoint/car scenes, add a sweeping secondary headlight polygon driven by `Math.sin(timeSec * 0.72) * 260`.
3. **Side Rim-Light Lift:** Subtle top-right-to-center gradient (`rimTint`, `opacity: 0.08..0.16`).
4. **Swinging Overhead Tungsten Cone (Optional `tungstenSwing: true`):**
   - Pendulum angle: `Math.sin(timeSec * 1.45) * 9.2 + noise2D(...) * 1.5` degrees, pivoted at `(960, -40)`.
   - Realistic filament micro-flicker: sample `noise2D` at `16 Hz`; drop brightness to `0.72` whenever `noise < -0.58`.
   - Consists of: ceiling cord, trapezoid volumetric beam (`#FFF0B8 → #F5B84B → #D99430 → transparent`), dark metal lamp shade, radial bulb bloom (`r = 120`), and crisp `#FFFDF5` bulb core (`r = 11`).
5. **Character Emotional Aura (Optional `raincoatAura: { x, y, radius, intensity }`):**
   - Soft 4-stop radial golden glow (`#FDE68A → #F59E0B → #D97706 → transparent`) pulsing gently at `0.9 + 0.1 * Math.sin(timeSec * 1.85)`.
6. **Cinema Vignette:** Radial gradient centered at `(50%, 46%)`, `r = 68%` (`44%`: transparent → `78%`: `vignette * 0.52` → `100%`: `vignette * 0.96`). Default `vignetteIntensity = 0.45` (raise to `0.65–0.78` for night/interrogation/climax).
7. **Lightning / Impact Flash Pulse (`flashAtFrame`):** `0..2f` ramp to `0.92` opacity, `2..14f` decay back to `0`.
8. **Deterministic 35mm Film Grain (`filmGrainOpacity = 0.04`):**
   - Precompute `110` tiny deterministic light/dark rectangles (`1–3.2px`) inside a `160×160` SVG `<pattern>`, and shift `patternTransform` by `random("g-ox-" + frame) * 160` every frame. Gives organic cinema texture with near-zero render cost!

---

## 10. Weather & Atmospheric Particle Systems (`WeatherParticles`)

All particles MUST wrap seamlessly using `positiveMod(val, FIELD_SIZE)` with generous overscan padding (`WRAP_PAD_X = 240`, `WRAP_PAD_Y = 220`) so particles never pop in/out at screen edges.

### 10.1 Three-Depth Parallax Rain (`drizzle`, `heavy_monsoon`, `silver_transcendent_rain`)
Wind vector: `windAngleDeg = -14` (`dirX = sin(rad)`, `dirY = cos(rad)`).
| Depth Layer | Base Count | Streak Length | Speed (px/f) | Stroke Width | Opacity |
|---|---|---|---|---|---|
| **Far** | `78 × scale` | `18–32 px` | `22–32` | `1.0–1.35 px` | `0.15–0.28` |
| **Mid** | `52 × scale` | `34–58 px` | `38–54` | `1.65–2.3 px` | `0.32–0.52` |
| **Near** | `24 × scale` | `64–108 px` | `62–86` | `2.6–3.6 px` | `0.50–0.76` |

- `drizzle`: `densityBase = 0.58`, color `#B8C7D6`
- `heavy_monsoon`: `densityBase = 1.15`, color `#CBD5E1`
- `silver_transcendent_rain`: `densityBase = 1.05`, color `#F1F5F9` with **24% golden-lit streaks (`#FDE68A`)**

### 10.2 Ground Puddle Ripples (`showPuddleRipples: true`)
- Spawn `20 × intensity` ripples randomly across `x: 90..1830`, `y: 780..880`.
- Each ripple cycles every `28–54 frames`: outer ellipse expands `rx: 3 → 20..48`, `ry: 1.2 → 5..12` (`#DCE7F0`, `strokeWidth: 1.6`), secondary inner concentric ellipse trails at `0.58×` size after `t > 0.16`, plus a tiny 2-line V-splash during `t: 0..0.20`.

### 10.3 Floating Particles (`tungsten_dust`, `hood_sparks`, `smoke_embers`)
- **Tungsten Dust (`56` motes):** `#FEF3C7 / #E2E8F0 / #FDE68A`, `r: 1.4–3.8px`, gentle upward drift (`-0.35..-0.9 px/f`) + `noise2D` horizontal swirl, brightness weighted toward center light cone (`x = 960`).
- **Sparks / Embers (`42–48` motes):** `#FDE68A / #F59E0B / #F97316 / #EF4444`, faster upward rise (`-1.6..-4.5 px/f`), soft `2.4×` outer halo circle (`opacity * 0.22`) + crisp bright core, optional drifting dark smoke ellipses (`#1E1418`, `opacity: 0.14`) behind embers.

---

## 11. Typography, Title Cards & Word-Synced Pill Captions

### 11.1 Fonts (`src/utils/fonts.ts`)
- **English (`en`):** `Poppins` (loaded via `@remotion/google-fonts/Poppins`, weights `500, 600, 700, 800`)
- **Bangla (`bn`):** `Hind Siliguri` (loaded via `@remotion/google-fonts/HindSiliguri`, weights `500, 600, 700`)

### 11.2 Opening & Closing Title Card Design
- **Opening Overlay Title (Scene 01, Top-Left):**
  - Main title: uppercase, `fontSize: 34`, `fontWeight: 800`, `letterSpacing: 8`, fill `#DCE1DD` with subtle dark blur drop shadow (`#182027`, `feGaussianBlur stdDeviation="5"`).
  - Thin horizontal gold accent rule (`#D9A45B → transparent`, `height: 1.5px`) underneath.
  - Location/date subtitle: uppercase, `fontSize: 15`, `letterSpacing: 5`, fill `#B9C9CF`.
  - Gentle `10px` upward settle + smooth `18f` fade-in / `22f` fade-out.
- **Literary End Card (Final Scene, Centered):**
  - Deep warm-charcoal darkened backdrop with subtle falling rain streaks continuing softly.
  - Centered uppercase title (`fontSize: 58–68`, `letterSpacing: 12`, `#EFECE1`), centered delicate gold diamond-divider rule (`#D9A45B`), and author/credit subtitle (`fontSize: 24`, `letterSpacing: 4`, `#A8A295`).

### 11.3 Word-Synced Pill Captions (`PillCaptions.tsx`)
Captions sit cleanly inside the bottom `190px` safe zone and NEVER shift or jitter horizontally when words highlight:
- **Container Position:** `bottom: 42px`, centered horizontally, `maxWidth: 1520px`, `padding: 16px 32px 14px 32px`.
- **Glassmorphic Dark Pill:**
  - `backgroundColor: "rgba(10, 15, 26, 0.84)"`
  - `backdropFilter: "blur(10px)"`
  - `border: "1px solid rgba(255, 255, 255, 0.14)"`
  - `borderRadius: 18`
  - `boxShadow: "0 14px 36px rgba(0, 0, 0, 0.52), 0 2px 10px rgba(0, 0, 0, 0.34)"`
- **Chunking Rules:** Split strictly at sentence boundaries (`. ? ! ।`), then divide long sentences into balanced chunks of **at most 7 words** (`MAX_WORDS_PER_CHUNK = 7`).
- **Word States (Constant Padding — Zero Layout Shift!):**
  - `fontSize`: `36px` (EN) / `38px` (BN), `fontWeight: 600`, `lineHeight: 1.28`, `padding: "3px 6px 8px 6px"`.
  - **Upcoming word:** `rgba(248, 250, 252, 0.72)`
  - **Active spoken word:** **`#FFA500`** with subtle orange text glow (`0 0 14px rgba(255, 165, 0, 0.34)`) + an animated `3px` `#FFA500` underline bar (`scaleX: 0.18 → 1.0`, `transformOrigin: "left center"`).
  - **Already spoken word:** `#F8FAFC`

---

## 12. Signature Cinematic Shot Archetypes (Proven High-Impact Patterns)

In production testing, five specific compositional and visual storytelling archetypes consistently produced the strongest, most memorable film frames. Future agents should actively weave **all five archetypes** into every story (adapting the props/architecture to the new story's setting) rather than relying solely on standard medium character shots.

### Archetype A — Asymmetric Isolation & Warm Anchor (Establishing Street / Ensemble Wide)
- **Visual Reference:** `instructions_for_agent/visual_references/scene_ref_01_asymmetric_isolation_bus_stop.png`
- **When to use:** Opening establishing shots, social alienation, protagonist vs. crowd.
- **Exact Visual Pattern:**
  - **Asymmetric Group vs. Solo Framing:** Pack 2–4 secondary characters tightly together on one third (`x: 340..680`) under overlapping dark props (umbrellas, awnings, shadows), leaving open negative space in the middle, and isolate the protagonist alone on the opposite third (`x: 1180..1360`).
  - **Dual Warm Anchors in a Cold Frame:** Keep 90% of the frame cool desaturated slate-blue (`#243440 → #536875`), then place **one tiny practical warm light** (a glowing tea-stall lantern `#FCE09B` / `#D9993E` behind the protagonist) plus a **subtle translucent rim/aura** around the protagonist's silhouette.
  - **Layered Environmental Texture:** Place a corrugated tin roof or shopfront behind the action plane, a distant landmark silhouette (water tower, spire, crane) in Layer 1, elliptical wet puddle reflections on the ground (`y: 860..960`), and dark foreground framing silhouettes (umbrellas/shoulders) tucked into the bottom-left and bottom-right corners (`Layer 4`).
  - **Title Integration:** Tuck uppercase letter-spaced title + thin fading gold hairline + subtitle into the dark upper-left sky void (`x: 100, y: 68..135`).

### Archetype B — Architectural Landmark Through Weather & Single Practical Light (Atmospheric Establishing / POV)
- **Visual Reference:** `instructions_for_agent/visual_references/scene_ref_02_rainy_landmark_single_lamp.png`
- **When to use:** Location reveals, passing landmarks viewed from a vehicle or road, mood transitions, quiet dread.
- **Exact Visual Pattern:**
  - **Iconic Silhouette with Imperfect Craft Details:** Never draw sterile, pristine buildings. Add storytelling texture: exposed bent rebar rods jutting from unfinished concrete (`strokeWidth: 2.5..3.5`, organic angles), criss-crossing bamboo/wooden scaffolding poles (`#8B7A54` with dark `#1B1E21` lash-knot intersections), deep dark pointed/arched doorway voids (`#0D1419`), and muted brick/plaster weathering.
  - **Single Lonely Practical Lamp + Puddle Counter-Reflection:** Place one streetlamp or doorway bulb on the right third (`x ≈ 1400..1550`) with a soft radial golden bloom (`r = 90..130`, `opacity: 0.35..0.55`) and mirror it with a tiny warm golden oval reflection (`rx: 38, ry: 9`, `#D9993E`, `opacity: 0.45`) on the wet asphalt directly below it.
  - **Wind-Bent Organic Silhouettes:** Frame the landmark with wind-tilted palm fronds or tree branches (`Layer 1`, flat dark silhouette `#1A262E`) leaning in the exact direction of `windAngleDeg`.
  - **Diagonal Rain + Glass/Windshield Glare:** Combine 3-depth diagonal rain streaks with 1–2 broad, low-opacity (`0.06..0.10`) diagonal white/slate light-glare polygons to evoke looking through a rainy window or wet night air.

### Archetype C — Film-Noir Indirect Shadow Projection & Blind-Slat Lighting (Interior Suspense / Night Dread)
- **Visual Reference:** `instructions_for_agent/visual_references/scene_ref_03_noir_shadow_projection_blinds.png`
- **When to use:** Off-screen danger, curfew/storm nights, psychological tension, historical conflict, or moments where *showing less is scarier than showing everything*.
- **Exact Visual Pattern:**
  - **Projected Silhouette on a Light Beam:** Instead of drawing a literal threat outside, render a crisp vertical pale-lit curtain/wall panel (`x: 280..540`, soft vertical gradient `#B8AEA8 → #8C827D`, `opacity: 0.85`) and cast an animated **dark silhouette** (e.g., passing tank, marching soldiers, waving branches, or prowler) sliding across it (`fill: #1A1214`, `opacity: 0.55`) with a subtle diagonal searchlight beam cutting across the panel.
  - **Venetian Blind / Window Slat Stripes:** Render a dark louvered shuttered window on the right (`x: 1200..1660`) with warm firelight/streetlamp glow peeking between slats, and project **parallel angled light-and-shadow stripes** (`rotate(-22deg)`, `#5E2A22`, `opacity: 0.35`) diagonally across the interior wall and bed!
  - **Lived-In Domestic Micro-Props:** Ground the room with quiet, ordinary details—a wooden four-poster bed frame, a tiny wall calendar with a red header bar, a hanging rolled mosquito net or coat on a peg, and a small bedside kerosene lamp—all steeped in deep `crackdown_night` burgundy-black (`#160B10 → #5E1F1D`).
  - **Drifting Interior Motes + Curved Drape:** Add tiny warm ember/dust specs (`r: 1.5..3px`) floating in the dark room and a large curved dark foreground curtain arc sweeping in from the top-right edge (`Layer 4`).

### Archetype D — Aperture / Frame-Within-a-Frame Peek & Patterned Foreground Textiles (Intimate POV / Longing)
- **Visual Reference:** `instructions_for_agent/visual_references/scene_ref_04_curtain_aperture_dawn_mist.png`
- **When to use:** Secret observation, dawn after a storm, longing, eavesdropping, waking up, or emotional distance.
- **Exact Visual Pattern:**
  - **Symmetrical Parted Curtain Aperture:** Fill the left `35–40%` and right `35–40%` of the frame with heavy, softly pleated foreground curtains (`fill: #3A2E38 → #261D25`, subtle vertical fold lines + subtle repeating geometric diamond/floral textile pattern at `opacity: 0.14`), leaving a **narrow central vertical window opening (`x: 730..1180`)**.
  - **Geometric Window Grille Mid-Layer:** Across the central opening, place dark iron window bars (`stroke: #2A2428`, `strokeWidth: 6`) accented with small geometric diamond filigree ornaments (`<polygon>` outlines) where the bars intersect. This creates **4 simultaneous depth planes**: Curtains (front) → Iron Grille → Exterior Landmark (warm-lit pale dome/minaret/street outside) → Dawn Sky.
  - **Drifting Translucent Mist/Smoke Ribbons:** Overlay 6–10 wide, soft, horizontal translucent ellipses (`rx: 260..420, ry: 28..45`, `fill: #D8C7C4`, `opacity: 0.08..0.14`) drifting slowly left-to-right across the entire viewport (including slightly over the curtains) to bathe the frame in ethereal `smoky_dawn` atmosphere.

### Archetype E — Storytelling Destruction, Hero Geometric Vehicle & Headlight Cone (Action / Aftermath / Arrival)
- **Visual Reference:** `instructions_for_agent/visual_references/scene_ref_05_damaged_courtyard_vehicle_headlight.png`
- **When to use:** Arrivals, confrontations, vehicles waiting in the rain, aftermath of an explosion/storm, institutional exteriors.
- **Exact Visual Pattern:**
  - **Hero Geometric Vehicle Grammar:** Build vehicles (jeeps, buses, cars, rickshaws) with the **exact same clean dark-outlined geometric storybook rules** as characters:
    - Crisp `#1B1E21` `2.6px` outlines, flat/2-stop muted body panels (olive `#4F5A41`, vintage bus red `#8E2C28` + cream `#C8BFA8`), dark tinted window rectangles with subtle diagonal glass sheen + minimal interior silhouette (steering wheel / seat backs), concentric dark-grey/charcoal tires + hubcaps, and a grounded dark elliptical contact shadow directly beneath the chassis.
    - **Volumetric Headlight Cone:** Project a soft, expanding `<polygon>` beam (`#FCE09B → #D9993E → transparent`, `opacity: 0.55 → 0`) from the glowing circular headlamp (`#FDE68A`, `stroke: #1B1E21`) across the wet foreground ground, illuminating rain streaks and puddle ripples inside the beam!
  - **Environmental Damage Storytelling:** When a scene depicts conflict or aftermath, show concrete visual evidence in Layer 2: a jagged breached hole in a brick compound wall with scattered loose brick rectangles and a soft radial dark soot scorch (`radialGradient #080A0C → transparent`), a tilted wooden utility pole (`rotate(-5deg)`) with a crooked, damaged transformer box and slack catenary power lines (`<path d="M ... Q ...">`), and a small distant flag flapping gently on a flagpole.
  - **Foreground Vertical Framing Bars:** Place thin dark vertical foreground pillars or iron gate bars (`width: 14..24px`, `#0A1014`, `opacity: 0.72`) along the extreme left (`x: 40..130`) and right (`x: 1790..1880`) margins (`Layer 4`) to create a caged, watchful, voyeuristic framing depth.

---

## 13. Scene Composition Blueprint & Visual QA Checklist

### 13.1 Canonical Scene Layering Stack
Every shot inside `SceneXX.tsx` follows this exact JSX nesting order:
```tsx
<CameraRig
  durationInFrames={shotDuration}
  zoomFrom={1.0}
  zoomTo={1.06}
  panFromX={-18}
  panToX={18}
  handheldIntensity={0.18}
  letterbox={false}
  seed="s01-shot1"
>
  {/* Layers 0–5 Environment (with Characters mounted in Layer 3 via children!) */}
  <LocationEnvironment
    cameraOffsetX={camOffsetX}
    cameraOffsetY={camOffsetY}
    rainIntensity={0.85}
  >
    <HeroCharacter
      x={1240}
      y={828}
      scale={0.95}
      facing="left"
      view="three_quarter"
      pose="idle"
      expression="quietly_amused"
      rimLightColor="#9AB4C7"
      seed="s01-hero"
    />
  </LocationEnvironment>

  {/* Global 3-Depth Weather & Puddle Ripples */}
  <WeatherParticles
    mode="drizzle"
    intensity={0.85}
    windAngleDeg={-14}
    showPuddleRipples={true}
    seed="s01-weather"
  />

  {/* Cinema Color Grade, Volumetric Light Shafts, Vignette & 35mm Grain */}
  <LightingOverlay
    mood="cold_monsoon_overcast"
    vignetteIntensity={0.48}
    filmGrainOpacity={0.04}
  />
</CameraRig>
```
*(Note: `<PillCaptions />` is rendered ONCE at the master timeline level above all scenes so captions stay rock-steady and never bounce with camera shake or zoom!)*

### 13.2 Top 7 Visual Pitfalls to Avoid (Learned in Production)
1. **Invisible Close-Up Character:** Never mount a `<g>` character directly inside `<CameraRig>` without an `<svg width={1920} height={1080} viewBox="0 0 1920 1080">` or an Environment wrapper.
2. **Character-Vehicle / Prop Collision:** Always check exact `x` coordinates of moving vehicles (buses, cars, doors) vs. standing characters. Keep waiting characters on the right/safe curb (`x ≈ 1500..1680`) when a vehicle enters from the left (`busX ≈ -600 → 280`).
3. **SVG `<defs>` ID Collisions:** Always prefix every `<linearGradient>`, `<radialGradient>`, `<pattern>`, and `<filter>` ID with `useId().replace(/[^a-zA-Z0-9_-]/g, "")`. If two instances of the same character or environment share a hardcoded ID, one disappears when the other unmounts!
4. **White / Blank Edges During Pan or Tilt:** Every environment's sky, horizon, and ground `<rect>` MUST overscan from `x = -420` to `x = 2340`.
5. **Caption Overlap:** Never place a seated character's face, a floor insert prop, or key visual storytelling below `y = 885`—that belongs exclusively to `PillCaptions`.
6. **Non-Integer Render Scaling:** When rendering draft previews with `--scale`, ALWAYS choose a scale factor that yields **exact even integers** for `1920×1080` (e.g., `--scale=0.5` → `960×540`, `--scale=0.75` → `1440×810`, `--scale=1` → `1920×1080`). Avoid `--scale=0.67` (`1080 × 0.67 = 723.6`, which throws a `stitchFramesToVideo` integer error).
7. **Windows Sandbox & Google Fonts:** Rendering stills or MP4s that load `@remotion/google-fonts` requires network access to `fonts.gstatic.com` during Chromium bundling/render; run `remotion still` and `remotion render` outside offline sandboxes.

### 13.3 Pre-Render Visual QA Checklist
Before rendering any full video, inspect at least 4 key stills (`Scene01` wide, `Scene01` close-up, a mid-film dialogue/action shot, and the final climax + end card) with `npx remotion still <CompId> out/qa-<name>.png --frame=<N>` and verify:
- [ ] All characters are visible, grounded on contact shadows, and properly scaled to doorways/furniture/vehicles.
- [ ] No character overlaps a vehicle wheel, wall edge, or another character's face unintentionally.
- [ ] Warm focal light contrasts clearly against the muted environmental palette.
- [ ] All captions sit cleanly inside the bottom `190px` safe zone with zero overlap on faces or subtitles.
- [ ] Zero blank canvas edges during pans, zooms, or Dutch tilts.
- [ ] `npx tsc --noEmit` passes with `0` errors and `npx remotion versions` reports exact matching versions.
