import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { TimedWord } from "../engine/types";
import { getFontFamily, type SupportedLang } from "../utils/fonts";

export interface PillCaptionsProps {
  words: TimedWord[];
  lang?: SupportedLang;
  currentTimeSec?: number;
}

interface CaptionChunk {
  words: TimedWord[];
  startSec: number;
  endSec: number;
}

const MAX_WORDS_PER_CHUNK = 7;
const SENTENCE_END_REGEX = /[.?!।]["'”’)\]]*$/;

const buildCaptionChunks = (words: TimedWord[]): CaptionChunk[] => {
  if (words.length === 0) {
    return [];
  }

  // First group cleanly by sentence boundaries (. ? ! ।)
  const sentences: TimedWord[][] = [];
  let currentSentence: TimedWord[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    currentSentence.push(word);
    if (SENTENCE_END_REGEX.test(word.word.trim())) {
      sentences.push(currentSentence);
      currentSentence = [];
    }
  }
  if (currentSentence.length > 0) {
    sentences.push(currentSentence);
  }

  // Subdivide sentences longer than MAX_WORDS_PER_CHUNK into balanced chunks
  const chunks: CaptionChunk[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= MAX_WORDS_PER_CHUNK) {
      chunks.push({
        words: sentence,
        startSec: sentence[0].start,
        endSec: sentence[sentence.length - 1].end,
      });
    } else {
      const chunkCount = Math.ceil(sentence.length / MAX_WORDS_PER_CHUNK);
      const targetSize = Math.ceil(sentence.length / chunkCount);
      for (let offset = 0; offset < sentence.length; offset += targetSize) {
        const slice = sentence.slice(offset, offset + targetSize);
        if (slice.length > 0) {
          chunks.push({
            words: slice,
            startSec: slice[0].start,
            endSec: slice[slice.length - 1].end,
          });
        }
      }
    }
  }

  return chunks;
};

export const PillCaptions: React.FC<PillCaptionsProps> = ({
  words,
  lang = "en",
  currentTimeSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const now = currentTimeSec !== undefined ? currentTimeSec : frame / Math.max(1, fps);
  const chunks = useMemo(() => buildCaptionChunks(words), [words]);

  if (chunks.length === 0) {
    return null;
  }

  // Resolve the active chunk without abrupt flicker across micro-pauses
  let activeChunk: CaptionChunk | null = null;
  let chunkExitSec = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const nextChunk = chunks[i + 1];
    const leadInStart = i === 0 ? chunk.startSec - 0.06 : chunk.startSec - 0.03;
    const maxHoldAfter = nextChunk
      ? Math.min(chunk.endSec + 0.28, nextChunk.startSec - 0.03)
      : chunk.endSec + 0.42;
    const effectiveEnd = Math.max(chunk.endSec, maxHoldAfter);

    if (now >= leadInStart && now <= effectiveEnd) {
      activeChunk = chunk;
      chunkExitSec = effectiveEnd;
      break;
    }
  }

  if (!activeChunk) {
    return null;
  }

  const fadeInEnd = activeChunk.startSec + 0.08;
  const fadeOutStart = Math.max(fadeInEnd + 0.01, chunkExitSec - 0.12);
  const safeExit = Math.max(fadeOutStart + 0.01, chunkExitSec);

  const pillOpacity = interpolate(
    now,
    [activeChunk.startSec - 0.06, fadeInEnd, fadeOutStart, safeExit],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  if (pillOpacity <= 0.01) {
    return null;
  }

  const fontFamily = getFontFamily(lang);
  const fontSize = lang === "bn" ? 38 : 36;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: 42,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          paddingLeft: 64,
          paddingRight: 64,
          opacity: pillOpacity,
        }}
      >
        <div
          style={{
            maxWidth: 1520,
            padding: "16px 32px 14px 32px",
            backgroundColor: "rgba(10, 15, 26, 0.84)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            borderRadius: 18,
            boxShadow:
              "0 14px 36px rgba(0, 0, 0, 0.52), 0 2px 10px rgba(0, 0, 0, 0.34)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            columnGap: 4,
            rowGap: 2,
          }}
        >
          {activeChunk.words.map((item, idx) => {
            const nextItem = activeChunk.words[idx + 1];
            const wordDuration = Math.max(0.05, item.end - item.start);
            const activeEnd = nextItem
              ? Math.max(item.end, Math.min(nextItem.start, item.end + 0.14))
              : item.end + 0.18;

            const isActive = now >= item.start && now < activeEnd;
            const isSpoken = now >= activeEnd;

            const textColor = isActive
              ? "#FFA500"
              : isSpoken
              ? "#F8FAFC"
              : "rgba(248, 250, 252, 0.72)";

            const underlineScale = isActive
              ? interpolate(
                  now,
                  [item.start, item.start + Math.max(0.04, wordDuration * 0.7)],
                  [0.18, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }
                )
              : 0;

            const underlineOpacity = isActive
              ? interpolate(
                  now,
                  [
                    item.start,
                    item.start + 0.03,
                    Math.max(item.start + 0.04, activeEnd - 0.04),
                    Math.max(item.start + 0.05, activeEnd),
                  ],
                  [0, 1, 1, 0],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }
                )
              : 0;

            return (
              <span
                key={`${item.start}-${idx}`}
                style={{
                  position: "relative",
                  display: "inline-block",
                  padding: "3px 6px 8px 6px",
                  fontFamily,
                  fontSize,
                  fontWeight: 600,
                  lineHeight: 1.28,
                  letterSpacing: lang === "bn" ? "0px" : "0.01em",
                  color: textColor,
                  whiteSpace: "pre",
                  textShadow: isActive
                    ? "0 0 14px rgba(255, 165, 0, 0.34)"
                    : "0 1px 3px rgba(0, 0, 0, 0.55)",
                }}
              >
                {item.word}
                <span
                  style={{
                    position: "absolute",
                    left: 6,
                    right: 6,
                    bottom: 1,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: "#FFA500",
                    transform: `scaleX(${underlineScale.toFixed(3)})`,
                    transformOrigin: "left center",
                    opacity: underlineOpacity,
                    boxShadow: "0 0 8px rgba(255, 165, 0, 0.65)",
                  }}
                />
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
