import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SAMPLE_RATE = 44100;
const OUT_ROOT = path.resolve("public/audio");
const TMP_DIR = path.resolve("out/sfx-tmp");

fs.mkdirSync(TMP_DIR, { recursive: true });

// Deterministic PRNG so generated audio is 100% reproducible
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeWavAndConvertToMp3(relPath, durationSec, renderStereoSample) {
  const numSamples = Math.floor(durationSec * SAMPLE_RATE);
  const dataBytes = numSamples * 4; // 16-bit stereo
  const buf = Buffer.alloc(44 + dataBytes);

  // RIFF header
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  let peak = 0.001;
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    const [l, r] = renderStereoSample(t, i, numSamples);
    left[i] = l;
    right[i] = r;
    const al = Math.abs(l);
    const ar = Math.abs(r);
    if (al > peak) peak = al;
    if (ar > peak) peak = ar;
  }

  const gain = peak > 0.92 ? 0.92 / peak : 1.0;
  for (let i = 0; i < numSamples; i++) {
    const li = Math.max(-32767, Math.min(32767, Math.round(left[i] * gain * 32767)));
    const ri = Math.max(-32767, Math.min(32767, Math.round(right[i] * gain * 32767)));
    buf.writeInt16LE(li, 44 + i * 4);
    buf.writeInt16LE(ri, 44 + i * 4 + 2);
  }

  const outMp3 = path.join(OUT_ROOT, relPath);
  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  const tmpWav = path.join(TMP_DIR, relPath.replace(/[\\/]/g, "_") + ".wav");
  fs.writeFileSync(tmpWav, buf);

  execFileSync(
    "ffmpeg",
    ["-y", "-i", tmpWav, "-ar", "44100", "-ac", "2", "-b:a", "128k", outMp3],
    { stdio: "ignore" }
  );
  fs.unlinkSync(tmpWav);
  console.log(`  Generated ${relPath} (${durationSec}s)`);
}

function makeLoopFade(t, dur, fade = 0.8) {
  if (t < fade) return t / fade;
  if (t > dur - fade) return (dur - t) / fade;
  return 1.0;
}

function generateMusicPad(relPath, freqs, dur = 24, seed = 1, shimmer = 0.15, pulseHz = 0.25) {
  const rng = mulberry32(seed);
  const phases = freqs.map(() => rng() * Math.PI * 2);
  writeWavAndConvertToMp3(relPath, dur, (t) => {
    const env = makeLoopFade(t, dur, 1.2);
    const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * pulseHz * t);
    let l = 0;
    let r = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      const detune = 1 + (k % 2 === 0 ? 0.0025 : -0.0025);
      const s1 = Math.sin(2 * Math.PI * f * t + phases[k]);
      const s2 = Math.sin(2 * Math.PI * f * detune * t + phases[k] * 1.3);
      const harm = shimmer * Math.sin(2 * Math.PI * f * 2 * t + phases[k]);
      const w = (1 / freqs.length) * (k === 0 ? 1.2 : 0.85);
      l += (s1 * 0.7 + s2 * 0.3 + harm) * w;
      r += (s2 * 0.7 + s1 * 0.3 - harm * 0.8) * w;
    }
    return [l * env * swell * 0.45, r * env * swell * 0.45];
  });
}

console.log("Generating 4 loopable music beds...");
// 1. Monsoon Melancholy (D minor 9 warm atmospheric strings)
generateMusicPad("music/monsoon_melancholy.mp3", [73.42, 146.83, 174.61, 220.0, 261.63, 329.63], 24, 101, 0.12, 0.125);
// 2. Checkpoint Tension (Low C# minor drone + tense tritone pulse)
generateMusicPad("music/checkpoint_tension.mp3", [69.3, 138.59, 164.81, 196.0, 207.65], 24, 202, 0.08, 0.5);
// 3. Interrogation Dread (Cold stark low A minor/dim hollow drone)
generateMusicPad("music/interrogation_dread.mp3", [55.0, 110.0, 130.81, 164.81, 233.08], 24, 303, 0.06, 0.25);
// 4. Transcendent Rain (Luminous F major 9 / D minor uplifting cinematic swell)
generateMusicPad("music/transcendent_rain.mp3", [87.31, 130.81, 174.61, 220.0, 261.63, 329.63, 392.0], 24, 404, 0.22, 0.166);

console.log("Generating 4 loopable ambience beds...");
// Rain monsoon loop (warm filtered noise + subtle droplets)
{
  const rng = mulberry32(501);
  let lpL = 0, lpR = 0;
  writeWavAndConvertToMp3("sfx/ambience/rain_monsoon_loop.mp3", 16, (t) => {
    const env = makeLoopFade(t, 16, 0.6);
    const nL = rng() * 2 - 1;
    const nR = rng() * 2 - 1;
    lpL = lpL * 0.86 + nL * 0.14;
    lpR = lpR * 0.86 + nR * 0.14;
    const gust = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.125 * t);
    return [lpL * gust * env * 0.55, lpR * gust * env * 0.55];
  });
}
// Bus engine + rain on glass
{
  const rng = mulberry32(502);
  let lp = 0;
  writeWavAndConvertToMp3("sfx/ambience/bus_engine_rain.mp3", 16, (t) => {
    const env = makeLoopFade(t, 16, 0.6);
    const rumble = Math.sin(2 * Math.PI * 46 * t) * 0.25 + Math.sin(2 * Math.PI * 92 * t) * 0.12;
    const rattle = Math.sin(2 * Math.PI * 14 * t) * 0.06;
    lp = lp * 0.85 + (rng() * 2 - 1) * 0.15;
    const sig = (rumble + rattle + lp * 0.35) * env * 0.5;
    return [sig, sig * 0.96];
  });
}
// Interrogation hum (hollow room + 60Hz tungsten buzz)
{
  const rng = mulberry32(503);
  let lp = 0;
  writeWavAndConvertToMp3("sfx/ambience/interrogation_hum.mp3", 16, (t) => {
    const env = makeLoopFade(t, 16, 0.6);
    const hum = Math.sin(2 * Math.PI * 60 * t) * 0.14 + Math.sin(2 * Math.PI * 120 * t) * 0.07 + Math.sin(2 * Math.PI * 180 * t) * 0.03;
    lp = lp * 0.96 + (rng() * 2 - 1) * 0.04;
    return [(hum + lp * 0.25) * env * 0.45, (hum + lp * 0.25) * env * 0.45];
  });
}
// Crackdown night distant (low muffled rumble & dark wind)
{
  const rng = mulberry32(504);
  let lp = 0;
  writeWavAndConvertToMp3("sfx/ambience/crackdown_night_distant.mp3", 16, (t) => {
    const env = makeLoopFade(t, 16, 0.6);
    lp = lp * 0.97 + (rng() * 2 - 1) * 0.03;
    const distant = Math.sin(2 * Math.PI * 38 * t) * 0.18 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.25 * t));
    return [(lp * 0.6 + distant) * env * 0.5, (lp * 0.55 + distant) * env * 0.5];
  });
}

console.log("Generating 20 punctual SFX & foley cues...");
const sfxList = [
  ["sfx/transitions/whoosh.mp3", 0.9, 601, (t, rng, st) => {
    const env = Math.sin(Math.PI * (t / 0.9));
    st.lp = (st.lp || 0) * (0.92 - 0.3 * env) + (rng() * 2 - 1) * (0.08 + 0.3 * env);
    return [st.lp * env * 0.8, st.lp * env * 0.8];
  }],
  ["sfx/transitions/sub_drop.mp3", 1.4, 602, (t) => {
    const f = 95 * Math.exp(-t * 2.2) + 28;
    const env = Math.exp(-t * 2.1);
    const s = Math.sin(2 * Math.PI * f * t) * env * 0.85;
    return [s, s];
  }],
  ["sfx/transitions/rain_wash_dissolve.mp3", 1.6, 603, (t, rng, st) => {
    const env = Math.sin(Math.PI * (t / 1.6));
    st.lp = (st.lp || 0) * 0.78 + (rng() * 2 - 1) * 0.22;
    return [st.lp * env * 0.7, st.lp * env * 0.7];
  }],
  ["sfx/stingers/tension_hit.mp3", 1.8, 604, (t, rng) => {
    const env = Math.exp(-t * 2.4);
    const hit = (Math.sin(2 * Math.PI * 62 * t) + Math.sin(2 * Math.PI * 93 * t) * 0.6 + (rng() * 2 - 1) * 0.25 * Math.exp(-t * 14)) * env;
    return [hit * 0.8, hit * 0.8];
  }],
  ["sfx/stingers/fire_spark.mp3", 1.1, 605, (t, rng) => {
    const env = Math.exp(-t * 4.5);
    const crackle = ((rng() > 0.92 ? (rng() * 2 - 1) : 0) + Math.sin(2 * Math.PI * 440 * t) * 0.15) * env;
    return [crackle * 0.75, crackle * 0.75];
  }],
  ["sfx/stingers/revelation_swell.mp3", 2.2, 606, (t) => {
    const env = Math.sin(Math.PI * (t / 2.2));
    const chord = Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * 277.18 * t) * 0.7 + Math.sin(2 * Math.PI * 329.63 * t) * 0.6 + Math.sin(2 * Math.PI * 440 * t) * 0.4;
    return [chord * env * 0.25, chord * env * 0.25];
  }],
  ["sfx/foley/bus_brake_hiss.mp3", 1.4, 607, (t, rng, st) => {
    const env = Math.exp(-t * 2.3) * Math.min(1, t / 0.05);
    const squeal = Math.sin(2 * Math.PI * (1420 - t * 240) * t) * 0.18;
    st.lp = (st.lp || 0) * 0.65 + (rng() * 2 - 1) * 0.35;
    const s = (st.lp * 0.6 + squeal) * env * 0.7;
    return [s, s];
  }],
  ["sfx/foley/bus_door_rattle.mp3", 1.0, 608, (t, rng) => {
    const env = Math.exp(-t * 3.8);
    const clank = (Math.sin(2 * Math.PI * 190 * t) + Math.sin(2 * Math.PI * 310 * t) * 0.5) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 16 * t));
    const s = (clank * 0.45 + (rng() * 2 - 1) * 0.25) * env;
    return [s, s];
  }],
  ["sfx/foley/umbrella_pop.mp3", 0.45, 609, (t, rng) => {
    const env = Math.exp(-t * 14);
    const pop = Math.sin(2 * Math.PI * (180 * Math.exp(-t * 8) + 60) * t) * 0.7 + (rng() * 2 - 1) * 0.35;
    return [pop * env * 0.8, pop * env * 0.8];
  }],
  ["sfx/foley/thunder_distant.mp3", 3.2, 610, (t, rng, st) => {
    const env = Math.min(1, t / 0.15) * Math.exp(-t * 0.9);
    st.lp = (st.lp || 0) * 0.97 + (rng() * 2 - 1) * 0.03;
    const boom = Math.sin(2 * Math.PI * 44 * t) * 0.25 * Math.exp(-t * 1.6);
    return [(st.lp * 2.2 + boom) * env * 0.7, (st.lp * 2.1 + boom) * env * 0.7];
  }],
  ["sfx/foley/heartbeat_dram.mp3", 1.5, 611, (t) => {
    const beat1 = Math.exp(-Math.pow((t - 0.18) / 0.07, 2)) * Math.sin(2 * Math.PI * 52 * t);
    const beat2 = Math.exp(-Math.pow((t - 0.48) / 0.06, 2)) * Math.sin(2 * Math.PI * 46 * t) * 0.75;
    const beat3 = Math.exp(-Math.pow((t - 0.95) / 0.07, 2)) * Math.sin(2 * Math.PI * 52 * t);
    const beat4 = Math.exp(-Math.pow((t - 1.22) / 0.06, 2)) * Math.sin(2 * Math.PI * 46 * t) * 0.75;
    const s = (beat1 + beat2 + beat3 + beat4) * 0.85;
    return [s, s];
  }],
  ["sfx/foley/footsteps_wet.mp3", 1.4, 612, (t, rng) => {
    const step = (center) => Math.exp(-Math.pow((t - center) / 0.05, 2));
    const e = step(0.2) + step(0.65) + step(1.1);
    const s = ((rng() * 2 - 1) * 0.45 + Math.sin(2 * Math.PI * 120 * t) * 0.25) * e * 0.7;
    return [s, s];
  }],
  ["sfx/foley/boot_stomp_aisle.mp3", 1.5, 613, (t, rng) => {
    const step = (c) => Math.exp(-Math.pow((t - c) / 0.04, 2));
    const e = step(0.25) + step(0.8) + step(1.3);
    const s = (Math.sin(2 * Math.PI * 75 * t) * 0.7 + (rng() * 2 - 1) * 0.35) * e * 0.85;
    return [s, s];
  }],
  ["sfx/foley/door_heavy.mp3", 1.2, 614, (t, rng) => {
    const creak = Math.sin(2 * Math.PI * (240 + 40 * Math.sin(8 * t)) * t) * 0.2 * Math.exp(-t * 2.5);
    const thud = Math.exp(-Math.pow((t - 0.65) / 0.06, 2)) * (Math.sin(2 * Math.PI * 65 * t) + (rng() * 2 - 1) * 0.3);
    const s = (creak + thud * 0.85) * 0.8;
    return [s, s];
  }],
  ["sfx/foley/jeep_engine_turn.mp3", 1.8, 615, (t, rng) => {
    const env = Math.sin(Math.PI * (t / 1.8));
    const rev = Math.sin(2 * Math.PI * (55 + 35 * env) * t) * 0.55 + (rng() * 2 - 1) * 0.15;
    return [rev * env * 0.65, rev * env * 0.65];
  }],
  ["sfx/foley/clipboard_slam.mp3", 0.55, 616, (t, rng) => {
    const env = Math.exp(-t * 16);
    const s = (Math.sin(2 * Math.PI * 160 * t) * 0.6 + (rng() * 2 - 1) * 0.5) * env * 0.85;
    return [s, s];
  }],
  ["sfx/foley/glasses_skitter.mp3", 1.1, 617, (t) => {
    const clink = (c, f) => Math.exp(-Math.pow((t - c) / 0.025, 2)) * Math.sin(2 * Math.PI * f * t);
    const s = (clink(0.1, 2800) + clink(0.24, 3150) * 0.8 + clink(0.42, 2600) * 0.6 + clink(0.65, 3400) * 0.4) * 0.6;
    return [s, s];
  }],
  ["sfx/foley/lightbulb_swing_creak.mp3", 1.6, 618, (t) => {
    const env = Math.sin(Math.PI * (t / 1.6));
    const f = 520 + 90 * Math.sin(2 * Math.PI * 1.2 * t);
    const s = Math.sin(2 * Math.PI * f * t) * 0.25 * env;
    return [s, s];
  }],
  ["sfx/foley/whip_rain_blend.mp3", 1.4, 619, (t, rng, st) => {
    const snap = Math.exp(-Math.pow((t - 0.18) / 0.02, 2)) * (rng() * 2 - 1) * 0.9;
    const rainEnv = Math.min(1, Math.max(0, (t - 0.15) / 0.35)) * Math.exp(-Math.max(0, t - 0.5) * 1.4);
    st.lp = (st.lp || 0) * 0.78 + (rng() * 2 - 1) * 0.22;
    const s = snap * 0.75 + st.lp * rainEnv * 0.75;
    return [s, s];
  }],
  ["sfx/foley/pigeons_flutter.mp3", 1.5, 620, (t, rng, st) => {
    const env = Math.sin(Math.PI * (t / 1.5));
    const flap = 0.5 + 0.5 * Math.sin(2 * Math.PI * 14 * t);
    st.lp = (st.lp || 0) * 0.72 + (rng() * 2 - 1) * 0.28;
    const s = st.lp * flap * env * 0.7;
    return [s, s * 0.9];
  }],
];

for (const [rel, dur, seed, fn] of sfxList) {
  const rng = mulberry32(seed);
  const st = {};
  writeWavAndConvertToMp3(rel, dur, (t) => fn(t, rng, st));
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
console.log("All 4 music tracks, 4 ambience loops, and 20 SFX cues generated successfully!");
