import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { noise2D } from "@remotion/noise";

export type WeatherMode =
  | "none"
  | "drizzle"
  | "heavy_monsoon"
  | "silver_transcendent_rain"
  | "tungsten_dust"
  | "hood_sparks"
  | "smoke_embers";

export interface WeatherParticlesProps {
  mode: WeatherMode;
  intensity?: number;
  windAngleDeg?: number;
  showPuddleRipples?: boolean;
  seed?: string;
}

interface RainDropSeed {
  x0: number;
  y0: number;
  length: number;
  speed: number;
  width: number;
  opacity: number;
  goldTint: boolean;
}

interface FloatingParticleSeed {
  x0: number;
  y0: number;
  radius: number;
  speedY: number;
  driftScale: number;
  phase: number;
  opacity: number;
  color: string;
}

interface RippleSeed {
  x: number;
  y: number;
  periodFrames: number;
  phaseOffset: number;
  maxRx: number;
  maxRy: number;
}

const WRAP_PAD_X = 240;
const WRAP_PAD_Y = 220;
const FIELD_W = 1920 + WRAP_PAD_X * 2;
const FIELD_H = 1080 + WRAP_PAD_Y * 2;

const positiveMod = (value: number, modulus: number): number => {
  return ((value % modulus) + modulus) % modulus;
};

const isRainMode = (mode: WeatherMode): boolean =>
  mode === "drizzle" ||
  mode === "heavy_monsoon" ||
  mode === "silver_transcendent_rain";

export const WeatherParticles: React.FC<WeatherParticlesProps> = ({
  mode,
  intensity = 1.0,
  windAngleDeg = -14,
  showPuddleRipples = false,
  seed = "weather",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clampedIntensity = Math.max(0.2, Math.min(1.5, intensity));
  const timeSec = frame / Math.max(1, fps);

  // Build 3 deterministic rain depth layers (far, mid, near)
  const rainLayers = useMemo(() => {
    if (!isRainMode(mode)) {
      return { far: [] as RainDropSeed[], mid: [] as RainDropSeed[], near: [] as RainDropSeed[] };
    }

    const densityBase =
      mode === "drizzle" ? 0.58 : mode === "heavy_monsoon" ? 1.15 : 1.05;
    const scale = densityBase * clampedIntensity;

    const farCount = Math.round(78 * scale);
    const midCount = Math.round(52 * scale);
    const nearCount = Math.round(24 * scale);

    const makeLayer = (
      tag: string,
      count: number,
      lenRange: [number, number],
      speedRange: [number, number],
      widthRange: [number, number],
      opacityRange: [number, number],
      goldChance: number
    ): RainDropSeed[] => {
      const list: RainDropSeed[] = [];
      for (let i = 0; i < count; i++) {
        const key = `${seed}-${mode}-${tag}-${i}`;
        list.push({
          x0: random(`${key}-x`) * FIELD_W,
          y0: random(`${key}-y`) * FIELD_H,
          length: lenRange[0] + random(`${key}-l`) * (lenRange[1] - lenRange[0]),
          speed: speedRange[0] + random(`${key}-s`) * (speedRange[1] - speedRange[0]),
          width: widthRange[0] + random(`${key}-w`) * (widthRange[1] - widthRange[0]),
          opacity:
            opacityRange[0] + random(`${key}-o`) * (opacityRange[1] - opacityRange[0]),
          goldTint: random(`${key}-g`) < goldChance,
        });
      }
      return list;
    };

    const goldChance = mode === "silver_transcendent_rain" ? 0.24 : 0;

    return {
      far: makeLayer("far", farCount, [18, 32], [22, 32], [1.0, 1.35], [0.15, 0.28], goldChance * 0.5),
      mid: makeLayer("mid", midCount, [34, 58], [38, 54], [1.65, 2.3], [0.32, 0.52], goldChance),
      near: makeLayer("near", nearCount, [64, 108], [62, 86], [2.6, 3.6], [0.5, 0.76], goldChance * 1.15),
    };
  }, [mode, clampedIntensity, seed]);

  // Build deterministic dust, sparks, or smoke/embers pool
  const floatingParticles = useMemo<FloatingParticleSeed[]>(() => {
    if (mode === "none" || isRainMode(mode)) {
      return [];
    }

    const baseCount =
      mode === "tungsten_dust" ? 56 : mode === "hood_sparks" ? 42 : 48;
    const count = Math.round(baseCount * clampedIntensity);
    const items: FloatingParticleSeed[] = [];

    const paletteByMode: Record<
      "tungsten_dust" | "hood_sparks" | "smoke_embers",
      string[]
    > = {
      tungsten_dust: ["#FEF3C7", "#E2E8F0", "#FDE68A"],
      hood_sparks: ["#FDE68A", "#F59E0B", "#FB923C"],
      smoke_embers: ["#F97316", "#EF4444", "#FBBF24", "#FB923C"],
    };

    const colors =
      mode === "tungsten_dust"
        ? paletteByMode.tungsten_dust
        : mode === "hood_sparks"
          ? paletteByMode.hood_sparks
          : paletteByMode.smoke_embers;

    for (let i = 0; i < count; i++) {
      const key = `${seed}-${mode}-fp-${i}`;
      const colorIdx = Math.floor(random(`${key}-c`) * colors.length);
      items.push({
        x0: random(`${key}-x`) * 1920,
        y0: random(`${key}-y`) * 1080,
        radius:
          mode === "tungsten_dust"
            ? 1.4 + random(`${key}-r`) * 2.4
            : 1.8 + random(`${key}-r`) * 3.2,
        speedY:
          mode === "tungsten_dust"
            ? -0.35 - random(`${key}-sy`) * 0.55
            : -1.6 - random(`${key}-sy`) * 2.9,
        driftScale: mode === "tungsten_dust" ? 26 : 48,
        phase: random(`${key}-p`) * 100,
        opacity: 0.35 + random(`${key}-o`) * 0.55,
        color: colors[colorIdx] ?? colors[0],
      });
    }
    return items;
  }, [mode, clampedIntensity, seed]);

  // Deterministic ground puddle ripples along y: 780..880
  const puddleRipples = useMemo<RippleSeed[]>(() => {
    if (!showPuddleRipples) {
      return [];
    }
    const count = Math.round(20 * clampedIntensity);
    const list: RippleSeed[] = [];
    for (let i = 0; i < count; i++) {
      const key = `${seed}-ripple-${i}`;
      const depth = random(`${key}-y`);
      list.push({
        x: 90 + random(`${key}-x`) * 1740,
        y: 780 + depth * 100,
        periodFrames: Math.round(28 + random(`${key}-per`) * 26),
        phaseOffset: Math.round(random(`${key}-off`) * 54),
        maxRx: 20 + depth * 28,
        maxRy: 5 + depth * 7,
      });
    }
    return list;
  }, [showPuddleRipples, clampedIntensity, seed]);

  if (mode === "none" && !showPuddleRipples) {
    return null;
  }

  // Convert wind angle (degrees from vertical) into unit rain direction vector
  const windRad = (windAngleDeg * Math.PI) / 180;
  const dirX = Math.sin(windRad);
  const dirY = Math.cos(windRad);

  const baseRainColor =
    mode === "silver_transcendent_rain"
      ? "#F1F5F9"
      : mode === "heavy_monsoon"
      ? "#CBD5E1"
      : "#B8C7D6";

  const renderRainLayer = (drops: RainDropSeed[], layerKey: string) => (
    <g key={layerKey} strokeLinecap="round">
      {drops.map((drop, idx) => {
        const x =
          positiveMod(drop.x0 + frame * drop.speed * dirX, FIELD_W) - WRAP_PAD_X;
        const y =
          positiveMod(drop.y0 + frame * drop.speed * dirY, FIELD_H) - WRAP_PAD_Y;
        const x2 = x + dirX * drop.length;
        const y2 = y + dirY * drop.length;
        const strokeColor = drop.goldTint ? "#FDE68A" : baseRainColor;

        return (
          <line
            key={idx}
            x1={x}
            y1={y}
            x2={x2}
            y2={y2}
            stroke={strokeColor}
            strokeWidth={drop.width}
            strokeOpacity={drop.opacity}
          />
        );
      })}
    </g>
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        {/* Expanding ground-plane puddle ripples */}
        {showPuddleRipples ? (
          <g fill="none">
            {puddleRipples.map((rip, idx) => {
              const localFrame = (frame + rip.phaseOffset) % rip.periodFrames;
              const t = localFrame / Math.max(1, rip.periodFrames - 1);
              const rx = interpolate(t, [0, 1], [3, rip.maxRx], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const ry = interpolate(t, [0, 1], [1.2, rip.maxRy], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const alpha = interpolate(t, [0, 0.12, 1], [0, 0.55, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const splashAlpha = interpolate(t, [0, 0.08, 0.2], [0, 0.65, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              return (
                <g key={idx}>
                  <ellipse
                    cx={rip.x}
                    cy={rip.y}
                    rx={rx}
                    ry={ry}
                    stroke="#DCE7F0"
                    strokeWidth={1.6}
                    strokeOpacity={alpha}
                  />
                  {t > 0.16 ? (
                    <ellipse
                      cx={rip.x}
                      cy={rip.y}
                      rx={rx * 0.58}
                      ry={ry * 0.58}
                      stroke="#CBD5E1"
                      strokeWidth={1.1}
                      strokeOpacity={alpha * 0.65}
                    />
                  ) : null}
                  {splashAlpha > 0.02 ? (
                    <g stroke="#E2E8F0" strokeWidth={1.3} strokeOpacity={splashAlpha}>
                      <line x1={rip.x - 3} y1={rip.y - 1} x2={rip.x - 6} y2={rip.y - 7} />
                      <line x1={rip.x + 3} y1={rip.y - 1} x2={rip.x + 6} y2={rip.y - 7} />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* 3-depth parallax rain streaks */}
        {isRainMode(mode) ? (
          <>
            {renderRainLayer(rainLayers.far, "rain-far")}
            {renderRainLayer(rainLayers.mid, "rain-mid")}
            {renderRainLayer(rainLayers.near, "rain-near")}
          </>
        ) : null}

        {/* Smoky wisps behind embers for crackdown / montage atmosphere */}
        {mode === "smoke_embers" ? (
          <g>
            {[0, 1, 2, 3, 4].map((idx) => {
              const drift = positiveMod(idx * 420 + frame * (0.9 + idx * 0.18), 2360) - 220;
              const baseY = 180 + idx * 145 + Math.sin(timeSec * 0.6 + idx) * 24;
              return (
                <ellipse
                  key={idx}
                  cx={drift}
                  cy={baseY}
                  rx={240 + idx * 35}
                  ry={58 + idx * 10}
                  fill="#1E1418"
                  fillOpacity={0.14 * clampedIntensity}
                />
              );
            })}
          </g>
        ) : null}

        {/* Tungsten dust motes, glowing hood sparks, and rising smoke embers */}
        {floatingParticles.length > 0 ? (
          <g>
            {floatingParticles.map((p, idx) => {
              const swirlX =
                noise2D(`${seed}-fp-x-${idx}`, timeSec * 0.45 + p.phase, 0.3) *
                p.driftScale;
              const x = positiveMod(p.x0 + swirlX + timeSec * 14 * dirX, 1960) - 20;
              const y = positiveMod(p.y0 + frame * p.speedY, 1140) - 30;
              const twinkle =
                0.55 + 0.45 * Math.sin(timeSec * 3.1 + p.phase);

              // Constrain tungsten dust brightness slightly toward center light cone
              const coneWeight =
                mode === "tungsten_dust"
                  ? interpolate(Math.abs(x - 960), [0, 520, 960], [1, 0.55, 0.18], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : 1;

              const finalOpacity = p.opacity * twinkle * coneWeight;

              return (
                <g key={idx}>
                  {mode !== "tungsten_dust" ? (
                    <circle
                      cx={x}
                      cy={y}
                      r={p.radius * 2.4}
                      fill={p.color}
                      fillOpacity={finalOpacity * 0.22}
                    />
                  ) : null}
                  <circle
                    cx={x}
                    cy={y}
                    r={p.radius}
                    fill={p.color}
                    fillOpacity={finalOpacity}
                  />
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
