import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { noise2D } from "@remotion/noise";

export interface CameraRigProps {
  children: React.ReactNode;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panFromX?: number;
  panToX?: number;
  panFromY?: number;
  panToY?: number;
  tiltDegFrom?: number;
  tiltDegTo?: number;
  handheldIntensity?: number;
  impactShakeAtFrame?: number;
  impactShakeStrength?: number;
  letterbox?: boolean;
  seed?: string;
}

const LETTERBOX_BAR_HEIGHT = 46;
const IMPACT_DECAY_FRAMES = 22;

export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.0,
  panFromX = 0,
  panToX = 0,
  panFromY = 0,
  panToY = 0,
  tiltDegFrom = 0,
  tiltDegTo = 0,
  handheldIntensity = 0,
  impactShakeAtFrame,
  impactShakeStrength = 14,
  letterbox = false,
  seed = "cam",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const safeEndFrame = Math.max(1, durationInFrames - 1);
  const progress = interpolate(frame, [0, safeEndFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const baseZoom = interpolate(progress, [0, 1], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const basePanX = interpolate(progress, [0, 1], [panFromX, panToX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const basePanY = interpolate(progress, [0, 1], [panFromY, panToY], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const baseTiltDeg = interpolate(progress, [0, 1], [tiltDegFrom, tiltDegTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Deterministic multi-frequency handheld drift (breathing + subtle nervous tremor)
  const timeSec = frame / Math.max(1, fps);
  const clampedHandheld = Math.max(0, handheldIntensity);

  let handheldX = 0;
  let handheldY = 0;
  let handheldTilt = 0;
  let handheldZoomOffset = 0;

  if (clampedHandheld > 0) {
    const slowX = noise2D(`${seed}-hh-slow-x`, timeSec * 0.42, 0.13);
    const slowY = noise2D(`${seed}-hh-slow-y`, 0.71, timeSec * 0.37);
    const fineX = noise2D(`${seed}-hh-fine-x`, timeSec * 2.15, 1.47);
    const fineY = noise2D(`${seed}-hh-fine-y`, 2.29, timeSec * 1.95);
    const rollNoise = noise2D(`${seed}-hh-roll`, timeSec * 0.55, 3.11);
    const breathNoise = noise2D(`${seed}-hh-breath`, timeSec * 0.31, 4.83);

    handheldX = (slowX * 7.5 + fineX * 2.4) * clampedHandheld;
    handheldY = (slowY * 5.5 + fineY * 1.9) * clampedHandheld;
    handheldTilt = rollNoise * 0.48 * clampedHandheld;
    handheldZoomOffset = breathNoise * 0.004 * clampedHandheld;
  }

  // Deterministic damped impact shake (bus brake jolt, thunder clap, interrogation punch)
  let impactX = 0;
  let impactY = 0;
  let impactTilt = 0;

  if (
    impactShakeAtFrame !== undefined &&
    frame >= impactShakeAtFrame &&
    frame <= impactShakeAtFrame + IMPACT_DECAY_FRAMES
  ) {
    const elapsed = frame - impactShakeAtFrame;
    const envelope =
      Math.exp(-elapsed * 0.19) *
      interpolate(elapsed, [0, IMPACT_DECAY_FRAMES], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

    const impulseX =
      noise2D(`${seed}-imp-x`, elapsed * 1.85, 0.41) * 0.7 +
      Math.cos(elapsed * 2.4) * 0.3;
    const impulseY =
      noise2D(`${seed}-imp-y`, 0.93, elapsed * 2.05) * 0.75 +
      Math.sin(elapsed * 2.9) * 0.25;
    const impulseRot = noise2D(`${seed}-imp-rot`, elapsed * 1.65, 1.77);

    impactX = impulseX * impactShakeStrength * envelope;
    impactY = impulseY * impactShakeStrength * 0.82 * envelope;
    impactTilt = impulseRot * (impactShakeStrength * 0.095) * envelope;
  }

  const finalZoom = Math.max(0.5, baseZoom + handheldZoomOffset);
  const finalPanX = basePanX + handheldX + impactX;
  const finalPanY = basePanY + handheldY + impactY;
  const finalTiltDeg = baseTiltDeg + handheldTilt + impactTilt;

  const transformStyle = `translate3d(${finalPanX.toFixed(2)}px, ${finalPanY.toFixed(2)}px, 0) rotate(${finalTiltDeg.toFixed(3)}deg) scale(${finalZoom.toFixed(4)})`;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        backgroundColor: "#080C12",
      }}
    >
      <AbsoluteFill
        style={{
          transform: transformStyle,
          transformOrigin: "50% 50%",
          willChange: "transform",
        }}
      >
        {children}
      </AbsoluteFill>

      {letterbox ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: LETTERBOX_BAR_HEIGHT,
              backgroundColor: "#040609",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.55)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: LETTERBOX_BAR_HEIGHT,
              backgroundColor: "#040609",
              boxShadow: "0 -4px 16px rgba(0, 0, 0, 0.55)",
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
