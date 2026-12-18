import type { SupportedLang } from "../utils/fonts";

export interface TimedWord {
  word: string;
  start: number;
  end: number;
}

export interface SfxCue {
  file: string;
  atPct: number;
  volume: number;
}

export interface SceneAudioSpec {
  id: string;
  music: string;
  ambience: string;
  text: string;
  pauseAfter: number;
  sfx: SfxCue[];
  start?: number;
  end?: number;
}

export interface SceneProps {
  lang: SupportedLang;
  durationInFrames: number;
  words: TimedWord[];
  shotStartSec: number;
}
