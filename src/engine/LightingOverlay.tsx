import React, { useId, useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { noise2D } from "@remotion/noise";

export type LightingMood =
  | "cold_monsoon_overcast"
  | "warm_raincoat_glow"
  | "crackdown_night"
  | "smoky_dawn"
  | "checkpoint_glare"
  | "stark_tungsten_wait"
  | "dutch_angle_storm"
  | "chemistry_monsoon_flashback"
  | "transcendent_rain";

export interface RaincoatAuraConfig {
  x: number;
  y: number;
  radius?: number;
  intensity?: number;
}

export interface LightingOverlayProps {
  mood: LightingMood;
  vignetteIntensity?: number;
  tungstenSwing?: boolean;
  raincoatAura?: RaincoatAuraConfig;
  flashAtFrame?: number;
  flashColor?: string;
  filmGrainOpacity?: number;
}

interface MoodPalette {
  topWash: string;
  bottomWash: string;
  washOpacity: number;
  vignetteEdge: string;
  shaftColor: string;
  shaftOpacity: number;
  rimTint: string;
  rimOpacity: number;
  flickerFire?: boolean;
  headlightSweep?: boolean;
}

const MOOD_PALETTES: Record<LightingMood, MoodPalette> = {
  cold_monsoon_overcast: {
    topWash: "#1D3244",
    bottomWash: "#4A6475",
    washOpacity: 0.24,
    vignetteEdge: "#091118",
    shaftColor: "#9AB4C7",
    shaftOpacity: 0.1,
    rimTint: "#6C8DA3",
    rimOpacity: 0.08,
  },
  warm_raincoat_glow: {
    topWash: "#233645",
    bottomWash: "#C98B38",
    washOpacity: 0.2,
    vignetteEdge: "#0D131A",
    shaftColor: "#F2B857",
    shaftOpacity: 0.12,
    rimTint: "#E7A846",
    rimOpacity: 0.11,
  },
  crackdown_night: {
    topWash: "#160B10",
    bottomWash: "#5E1F1D",
    washOpacity: 0.36,
    vignetteEdge: "#050204",
    shaftColor: "#E0522B",
    shaftOpacity: 0.18,
    rimTint: "#F06430",
    rimOpacity: 0.16,
    flickerFire: true,
  },
  smoky_dawn: {
    topWash: "#2E283D",
    bottomWash: "#C28A78",
    washOpacity: 0.26,
    vignetteEdge: "#110F18",
    shaftColor: "#E6B698",
    shaftOpacity: 0.14,
    rimTint: "#D9A48B",
    rimOpacity: 0.11,
  },
  checkpoint_glare: {
    topWash: "#142029",
    bottomWash: "#2D393A",
    washOpacity: 0.28,
    vignetteEdge: "#060A0E",
    shaftColor: "#F5BE4F",
    shaftOpacity: 0.22,
    rimTint: "#E8B04A",
    rimOpacity: 0.14,
    headlightSweep: true,
  },
  stark_tungsten_wait: {
    topWash: "#121818",
    bottomWash: "#2B322C",
    washOpacity: 0.28,
    vignetteEdge: "#060808",
    shaftColor: "#F0B64D",
    shaftOpacity: 0.13,
    rimTint: "#D9A043",
    rimOpacity: 0.09,
  },
  dutch_angle_storm: {
    topWash: "#0D151E",
    bottomWash: "#263645",
    washOpacity: 0.32,
    vignetteEdge: "#040609",
    shaftColor: "#8DB0C9",
    shaftOpacity: 0.15,
    rimTint: "#E8A642",
    rimOpacity: 0.1,
  },
  chemistry_monsoon_flashback: {
    topWash: "#1C3F3B",
    bottomWash: "#4A7A72",
    washOpacity: 0.24,
    vignetteEdge: "#0B1B19",
    shaftColor: "#B7DED6",
    shaftOpacity: 0.16,
    rimTint: "#E2B857",
    rimOpacity: 0.12,
  },
  transcendent_rain: {
    topWash: "#1E3547",
    bottomWash: "#E8A63C",
    washOpacity: 0.24,
    vignetteEdge: "#080E14",
    shaftColor: "#FDE68A",
    shaftOpacity: 0.22,
    rimTint: "#F5B041",
    rimOpacity: 0.16,
  },
};

interface GrainSpeck {
  x: number;
  y: number;
  w: number;
  h: number;
  light: boolean;
  alpha: number;
}

const GRAIN_TILE_SIZE = 160;
const GRAIN_SPECK_COUNT = 110;

export const LightingOverlay: React.FC<LightingOverlayProps> = ({
  mood,
  vignetteIntensity = 0.45,
  tungstenSwing = false,
  raincoatAura,
  flashAtFrame,
  flashColor = "#E2E8F0",
  filmGrainOpacity = 0.04,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawId = useId();
  const idPrefix = useMemo(() => rawId.replace(/[^a-zA-Z0-9_-]/g, ""), [rawId]);

  const timeSec = frame / Math.max(1, fps);
  const palette = MOOD_PALETTES[mood];
  const clampedVignette = Math.max(0, Math.min(1, vignetteIntensity));

  // Precomputed deterministic film-grain tile shifted per frame for fast 30fps playback
  const grainSpecks = useMemo<GrainSpeck[]>(() => {
    const items: GrainSpeck[] = [];
    for (let i = 0; i < GRAIN_SPECK_COUNT; i++) {
      items.push({
        x: random(`grain-x-${i}`) * GRAIN_TILE_SIZE,
        y: random(`grain-y-${i}`) * GRAIN_TILE_SIZE,
        w: 1 + random(`grain-w-${i}`) * 2.2,
        h: 1 + random(`grain-h-${i}`) * 2.2,
        light: random(`grain-c-${i}`) > 0.48,
        alpha: 0.28 + random(`grain-a-${i}`) * 0.55,
      });
    }
    return items;
  }, []);

  const grainShiftX = Math.floor(random(`g-ox-${frame}`) * GRAIN_TILE_SIZE);
  const grainShiftY = Math.floor(random(`g-oy-${frame}`) * GRAIN_TILE_SIZE);

  // Crackdown firelight flicker
  const firePulse = palette.flickerFire
    ? 0.65 +
      0.35 *
        Math.max(
          0,
          noise2D("crackdown-fire", timeSec * 5.2, 0.35) * 0.65 +
            Math.sin(timeSec * 11.4) * 0.35
        )
    : 1;

  // Checkpoint military headlight sweep
  const sweepOffset = palette.headlightSweep
    ? Math.sin(timeSec * 0.72) * 260 + noise2D("chk-sweep", timeSec * 0.4, 0.8) * 60
    : 0;

  // Swinging overhead volumetric tungsten cone + realistic filament micro-flicker
  const tungstenAngleDeg = tungstenSwing
    ? Math.sin(timeSec * 1.45) * 9.2 + noise2D("tungsten-sway", timeSec * 0.6, 0.2) * 1.5
    : 0;
  const filamentNoise = tungstenSwing
    ? noise2D("tungsten-flicker", timeSec * 16.0, 2.7)
    : 0;
  const tungstenFlicker = tungstenSwing
    ? filamentNoise < -0.58
      ? 0.72
      : 0.94 + filamentNoise * 0.06
    : 1;

  // Raincoat warm amber aura breathing
  const auraRadius = raincoatAura?.radius ?? 340;
  const auraBaseIntensity = raincoatAura?.intensity ?? 0.42;
  const auraPulse = raincoatAura
    ? auraBaseIntensity * (0.9 + 0.1 * Math.sin(timeSec * 1.85))
    : 0;

  // Impact / lightning / crackdown flash pulse
  let flashOpacity = 0;
  if (flashAtFrame !== undefined && frame >= flashAtFrame && frame <= flashAtFrame + 14) {
    const dt = frame - flashAtFrame;
    if (dt <= 2) {
      flashOpacity = interpolate(dt, [0, 2], [0.82, 0.92], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else {
      flashOpacity = interpolate(dt, [2, 14], [0.92, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={`${idPrefix}-wash`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.topWash} stopOpacity={palette.washOpacity} />
            <stop offset="58%" stopColor={palette.topWash} stopOpacity={palette.washOpacity * 0.35} />
            <stop offset="100%" stopColor={palette.bottomWash} stopOpacity={palette.washOpacity * 0.9} />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shaft`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.shaftColor} stopOpacity={palette.shaftOpacity * firePulse} />
            <stop offset="65%" stopColor={palette.shaftColor} stopOpacity={palette.shaftOpacity * 0.25 * firePulse} />
            <stop offset="100%" stopColor={palette.shaftColor} stopOpacity={0} />
          </linearGradient>

          <linearGradient id={`${idPrefix}-rim`} x1="100%" y1="15%" x2="35%" y2="75%">
            <stop offset="0%" stopColor={palette.rimTint} stopOpacity={palette.rimOpacity * firePulse} />
            <stop offset="100%" stopColor={palette.rimTint} stopOpacity={0} />
          </linearGradient>

          <radialGradient id={`${idPrefix}-vignette`} cx="50%" cy="46%" r="68%">
            <stop offset="44%" stopColor={palette.vignetteEdge} stopOpacity={0} />
            <stop offset="78%" stopColor={palette.vignetteEdge} stopOpacity={clampedVignette * 0.52} />
            <stop offset="100%" stopColor={palette.vignetteEdge} stopOpacity={clampedVignette * 0.96} />
          </radialGradient>

          {tungstenSwing ? (
            <>
              <linearGradient id={`${idPrefix}-tungsten-cone`} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FFF0B8" stopOpacity={0.55 * tungstenFlicker} />
                <stop offset="22%" stopColor="#F5B84B" stopOpacity={0.28 * tungstenFlicker} />
                <stop offset="72%" stopColor="#D99430" stopOpacity={0.1 * tungstenFlicker} />
                <stop offset="100%" stopColor="#C47E22" stopOpacity={0} />
              </linearGradient>
              <radialGradient id={`${idPrefix}-tungsten-bulb`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity={0.95 * tungstenFlicker} />
                <stop offset="30%" stopColor="#FCD34D" stopOpacity={0.52 * tungstenFlicker} />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
              </radialGradient>
            </>
          ) : null}

          {raincoatAura ? (
            <radialGradient id={`${idPrefix}-raincoat-aura`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity={auraPulse * 0.72} />
              <stop offset="38%" stopColor="#F59E0B" stopOpacity={auraPulse * 0.42} />
              <stop offset="74%" stopColor="#D97706" stopOpacity={auraPulse * 0.14} />
              <stop offset="100%" stopColor="#B45309" stopOpacity={0} />
            </radialGradient>
          ) : null}

          {filmGrainOpacity > 0 ? (
            <pattern
              id={`${idPrefix}-grain`}
              width={GRAIN_TILE_SIZE}
              height={GRAIN_TILE_SIZE}
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(${grainShiftX} ${grainShiftY})`}
            >
              {grainSpecks.map((speck, idx) => (
                <rect
                  key={idx}
                  x={speck.x}
                  y={speck.y}
                  width={speck.w}
                  height={speck.h}
                  fill={speck.light ? "#F8FAFC" : "#020617"}
                  fillOpacity={speck.alpha}
                />
              ))}
            </pattern>
          ) : null}
        </defs>

        {/* Atmospheric vertical color-script wash */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${idPrefix}-wash)`} />

        {/* Directional atmospheric light shafts */}
        <g>
          <polygon
            points={`${-120 + sweepOffset},0 ${620 + sweepOffset},0 ${1180 + sweepOffset},1080 ${240 + sweepOffset},1080`}
            fill={`url(#${idPrefix}-shaft)`}
          />
          {palette.headlightSweep ? (
            <polygon
              points={`${1980 + sweepOffset * 0.5},360 ${1980 + sweepOffset * 0.5},640 ${420 + sweepOffset},1080 ${120 + sweepOffset},740`}
              fill={`url(#${idPrefix}-shaft)`}
              opacity={0.78}
            />
          ) : null}
        </g>

        {/* Subtle side rim-light lift */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${idPrefix}-rim)`} />

        {/* Swinging overhead interrogation tungsten light cone */}
        {tungstenSwing ? (
          <g transform={`rotate(${tungstenAngleDeg.toFixed(2)} 960 -40)`}>
            <line
              x1={960}
              y1={-40}
              x2={960}
              y2={122}
              stroke="#141618"
              strokeWidth={4}
            />
            <polygon
              points="940,118 980,118 1580,1140 340,1140"
              fill={`url(#${idPrefix}-tungsten-cone)`}
            />
            <path
              d="M936 108 Q960 92 984 108 L992 124 L928 124 Z"
              fill="#1E2326"
              stroke="#0E1113"
              strokeWidth={2}
            />
            <circle
              cx={960}
              cy={132}
              r={120}
              fill={`url(#${idPrefix}-tungsten-bulb)`}
            />
            <circle cx={960} cy={130} r={11} fill="#FFFDF5" opacity={0.92 * tungstenFlicker} />
          </g>
        ) : null}

        {/* Warm golden-amber radial aura radiating from Mintu's raincoat */}
        {raincoatAura ? (
          <circle
            cx={raincoatAura.x}
            cy={raincoatAura.y}
            r={auraRadius}
            fill={`url(#${idPrefix}-raincoat-aura)`}
          />
        ) : null}

        {/* Cinema vignette */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${idPrefix}-vignette)`} />

        {/* Lightning / muzzle / impact flash pulse */}
        {flashOpacity > 0.002 ? (
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill={flashColor}
            fillOpacity={flashOpacity}
          />
        ) : null}

        {/* Deterministic animated 35mm film grain */}
        {filmGrainOpacity > 0 ? (
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill={`url(#${idPrefix}-grain)`}
            opacity={filmGrainOpacity}
          />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
