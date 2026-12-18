import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { EdgeTTS } from "@andresaya/edge-tts";

const SLUG = process.argv[2] || "my-story";
const LANG = process.argv[3] || "en";
const FPS = 30;

const DATA_DIR = path.resolve("src/stories", SLUG, "data");
const SCRIPT_PATH = path.join(DATA_DIR, `${SLUG}.${LANG}.json`);
const WORDS_PATH = path.join(DATA_DIR, `${SLUG}.${LANG}.words.json`);
const STORY_PLAN_PATH = path.join(DATA_DIR, "story_plan.json");
const CACHE_DIR = path.resolve("out/tts-cache", SLUG, LANG);
const OUT_AUDIO_DIR = path.resolve("public/audio", SLUG);
const MASTER_MP3 = path.join(OUT_AUDIO_DIR, `${SLUG}.${LANG}.mp3`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function probeDurationSec(filePath) {
  const out = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8" }
  ).trim();
  return parseFloat(out);
}

function normalizeToken(w) {
  return w.toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]/g, "");
}

/**
 * Align raw Edge TTS wordBoundaries back onto original script tokens
 * so all punctuation (. , ? ! : — " ') is preserved for clean captions.
 */
function restorePunctuation(originalText, boundaries, sceneOffsetSec) {
  const rawTokens = originalText.trim().split(/\s+/).filter(Boolean);
  if (!boundaries || boundaries.length === 0) {
    return [];
  }

  // Detect unit: Edge TTS ticks are 100ns (1e7 per sec), occasionally ms (1e3)
  const maxOffset = Math.max(...boundaries.map((b) => b.offset || 0));
  const divisor = maxOffset > 1e5 ? 1e7 : maxOffset > 1000 ? 1e3 : 1;

  const timed = boundaries.map((b) => ({
    text: String(b.text || "").trim(),
    start: sceneOffsetSec + (b.offset || 0) / divisor,
    end: sceneOffsetSec + ((b.offset || 0) + (b.duration || 0)) / divisor,
  }));

  const result = [];
  let tIdx = 0;

  for (let i = 0; i < rawTokens.length; i++) {
    const orig = rawTokens[i];
    const normOrig = normalizeToken(orig);

    if (tIdx >= timed.length) {
      const prev = result[result.length - 1];
      const fallbackStart = prev ? prev.end : sceneOffsetSec;
      result.push({
        word: orig,
        start: +fallbackStart.toFixed(3),
        end: +(fallbackStart + 0.15).toFixed(3),
      });
      continue;
    }

    // Direct or lookahead match within 3 tokens
    let matchedIdx = -1;
    for (let k = tIdx; k < Math.min(tIdx + 4, timed.length); k++) {
      const nt = normalizeToken(timed[k].text);
      if (nt && normOrig && (nt === normOrig || normOrig.startsWith(nt) || nt.startsWith(normOrig))) {
        matchedIdx = k;
        break;
      }
    }

    if (matchedIdx !== -1) {
      // Handle hyphenated/compound words that Edge TTS splits into multiple boundaries
      let endTime = timed[matchedIdx].end;
      const startTime = timed[matchedIdx].start;
      let combined = normalizeToken(timed[matchedIdx].text);
      let advance = matchedIdx + 1;
      while (
        advance < timed.length &&
        combined.length < normOrig.length &&
        normOrig.startsWith(combined + normalizeToken(timed[advance].text))
      ) {
        combined += normalizeToken(timed[advance].text);
        endTime = timed[advance].end;
        advance++;
      }
      result.push({
        word: orig,
        start: +startTime.toFixed(3),
        end: +Math.max(endTime, startTime + 0.05).toFixed(3),
      });
      tIdx = advance;
    } else {
      const cur = timed[tIdx];
      result.push({
        word: orig,
        start: +cur.start.toFixed(3),
        end: +Math.max(cur.end, cur.start + 0.05).toFixed(3),
      });
      tIdx++;
    }
  }

  return result;
}

async function synthesizeWithRetry(text, voice, rate, pitch, maxAttempts = 5) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const tts = new EdgeTTS();
      const res = await tts.generate(text, voice, {
        rate: rate || "+0%",
        pitch: pitch || "+0Hz",
        outputFormat: "audio-24khz-96kbitrate-mono-mp3",
      });
      return res;
    } catch (err) {
      const waitMs = 2000 * attempt;
      console.warn(
        `  [Retry ${attempt}/${maxAttempts}] Edge TTS error: ${err?.message || err}. Waiting ${waitMs}ms...`
      );
      if (attempt === maxAttempts) throw err;
      await sleep(waitMs);
    }
  }
}

async function main() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.mkdirSync(OUT_AUDIO_DIR, { recursive: true });

  const script = JSON.parse(fs.readFileSync(SCRIPT_PATH, "utf8"));
  const voiceCfg = script.voice || {
    voice: LANG === "bn" ? "bn-BD-PradeepNeural" : "en-US-BrianNeural",
    rate: "+0%",
    pitch: "+0Hz",
  };

  console.log(
    `Synthesizing ${script.scenes.length} scenes for ${SLUG} (${LANG}) with voice ${voiceCfg.voice}...`
  );

  const concatEntries = [];
  const allWords = [];
  let cursorSec = 0;

  for (let i = 0; i < script.scenes.length; i++) {
    const sc = script.scenes[i];
    const rawMp3 = path.join(CACHE_DIR, `${sc.id}.raw.mp3`);
    const paddedMp3 = path.join(CACHE_DIR, `${sc.id}.padded.mp3`);
    const rawWordsJson = path.join(CACHE_DIR, `${sc.id}.words.json`);

    let boundaries;
    if (fs.existsSync(rawMp3) && fs.existsSync(rawWordsJson)) {
      boundaries = JSON.parse(fs.readFileSync(rawWordsJson, "utf8"));
      console.log(`  [${i + 1}/${script.scenes.length}] ${sc.id} (cached)`);
    } else {
      console.log(`  [${i + 1}/${script.scenes.length}] Synthesizing ${sc.id}...`);
      const res = await synthesizeWithRetry(
        sc.text,
        voiceCfg.voice,
        voiceCfg.rate,
        voiceCfg.pitch
      );
      fs.writeFileSync(rawMp3, Buffer.from(res.audio));
      boundaries = res.wordBoundaries || [];
      fs.writeFileSync(rawWordsJson, JSON.stringify(boundaries, null, 2));
      // Pace requests by ~1.2s per 05_audio_pipeline.md
      if (i < script.scenes.length - 1) {
        await sleep(1200);
      }
    }

    const pauseAfter = typeof sc.pauseAfter === "number" ? sc.pauseAfter : 0.45;
    // Pad trailing silence & standardize sample rate to 44.1kHz stereo for clean concat
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        rawMp3,
        "-af",
        `apad=pad_dur=${pauseAfter}`,
        "-ar",
        "44100",
        "-ac",
        "2",
        "-b:a",
        "128k",
        paddedMp3,
      ],
      { stdio: "ignore" }
    );

    const durSec = probeDurationSec(paddedMp3);
    const sceneWords = restorePunctuation(sc.text, boundaries, cursorSec);
    allWords.push(...sceneWords);

    sc.start = +cursorSec.toFixed(3);
    sc.end = +(cursorSec + durSec).toFixed(3);
    sc.durationSec = +durSec.toFixed(3);
    sc.startFrame = Math.round(sc.start * FPS);
    sc.durationInFrames = Math.max(1, Math.round(durSec * FPS));

    cursorSec += durSec;
    concatEntries.push(`file '${paddedMp3.replace(/\\/g, "/")}'`);
  }

  // Stitch all padded scene MP3s and apply -16 LUFS loudnorm
  const listPath = path.join(CACHE_DIR, "concat.txt");
  fs.writeFileSync(listPath, concatEntries.join("\n"));

  console.log("Stitching master narration and normalizing to -16 LUFS...");
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listPath,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-b:a",
      "192k",
      MASTER_MP3,
    ],
    { stdio: "ignore" }
  );

  const masterDur = probeDurationSec(MASTER_MP3);
  script.totalDurationSec = +masterDur.toFixed(3);
  script.totalDurationInFrames = Math.round(masterDur * FPS);

  fs.writeFileSync(SCRIPT_PATH, JSON.stringify(script, null, 2));
  fs.writeFileSync(WORDS_PATH, JSON.stringify(allWords, null, 2));

  // Also sync exact scene start/end/durationInFrames back into story_plan.json
  if (fs.existsSync(STORY_PLAN_PATH)) {
    const storyPlan = JSON.parse(fs.readFileSync(STORY_PLAN_PATH, "utf8"));
    const byId = new Map(script.scenes.map((s) => [s.id, s]));
    for (const sc of storyPlan.scenes || []) {
      const timed = byId.get(sc.id);
      if (timed) {
        sc.start = timed.start;
        sc.end = timed.end;
        sc.durationSec = timed.durationSec;
        sc.startFrame = timed.startFrame;
        sc.durationInFrames = timed.durationInFrames;
      }
    }
    storyPlan.meta.lockedDurationSec = script.totalDurationSec;
    storyPlan.meta.lockedDurationInFrames = script.totalDurationInFrames;
    fs.writeFileSync(STORY_PLAN_PATH, JSON.stringify(storyPlan, null, 2));
  }

  console.log(
    `DONE! Master MP3: ${MASTER_MP3} (${masterDur.toFixed(2)}s / ${Math.round(masterDur * FPS)} frames, ${allWords.length} timed words)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
