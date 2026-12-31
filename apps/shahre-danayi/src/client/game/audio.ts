// ── AUDIO ENGINE ───────────────────────────────────────────
// Web Audio synthesizer for playful UI sound effects, plus looping
// background tracks by Kevin MacLeod (incompetech.com), licensed under
// Creative Commons: By Attribution 4.0:
//   - Main:  "Jaunty Gumption" (assets/audio/bgm.mp3)
//   - Speed: "Pixelland" (assets/audio/bgm-speed.mp3)

import { assetUrl } from "../state/routes";
import { readStorage, STORAGE_KEYS, writeStorage } from "./storage";

export type MusicTrack = "main" | "speed";

const BGM_TRACKS: Record<MusicTrack, string> = {
  main: "assets/audio/bgm.mp3",
  speed: "assets/audio/bgm-speed.mp3",
};
const BGM_VOLUME = 0.35;
const BGM_DUCK_VOLUME = 0.1;

const NOTE = {
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
  A6: 1760.0,
};

const DIGIT_SCALE = [
  NOTE.C5,
  NOTE.D5,
  NOTE.E5,
  NOTE.G5,
  NOTE.A5,
  NOTE.C6,
  NOTE.D6,
  NOTE.E6,
  NOTE.G6,
  NOTE.A6,
];

const AudioCtor: typeof AudioContext | undefined =
  window.AudioContext ??
  (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxGain: GainNode | null = null;

let musicEnabled = readStorage(STORAGE_KEYS.music) !== "0";
let isDucking = false;
let duckTimer: ReturnType<typeof setTimeout> | null = null;
let sfxStamp = 0;
let initialized = false;

let bgmAudio: HTMLAudioElement | null = null;
let currentTrack: MusicTrack = "main";
let musicUnlocked = false;

type ToneOptions = {
  type?: OscillatorType;
  gain?: number;
  endFreq?: number | null;
  attack?: number;
  dest?: GainNode | null;
};

function ensureBgm(): HTMLAudioElement {
  if (bgmAudio) return bgmAudio;
  bgmAudio = new Audio();
  bgmAudio.loop = true;
  bgmAudio.preload = "auto";
  bgmAudio.src = assetUrl(BGM_TRACKS[currentTrack]);
  applyBgmVolume();
  bgmAudio.addEventListener("canplay", () => {
    if (musicEnabled && !document.hidden) startMusic();
  });
  bgmAudio.load();
  return bgmAudio;
}

function ensureContext(): AudioContext | null {
  if (!AudioCtor) return null;
  if (!ctx) {
    ctx = new AudioCtor();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 4;

    masterGain = ctx.createGain();
    masterGain.gain.value = 1;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.65;

    sfxGain.connect(masterGain);
    masterGain.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function applyBgmVolume(): void {
  if (!bgmAudio) return;
  const target = musicEnabled ? (isDucking ? BGM_DUCK_VOLUME : BGM_VOLUME) : 0;
  bgmAudio.volume = Math.max(0, Math.min(1, target));
}

function tone(freq: number, startTime: number, duration: number, options?: ToneOptions): void {
  if (!ctx) return;
  const {
    type = "triangle",
    gain = 0.25,
    endFreq = null,
    attack = 0.008,
    dest = sfxGain,
  } = options ?? {};
  if (!dest) return;

  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(env);
  env.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function startMusic(): void {
  if (!musicEnabled) return;
  ensureContext();
  const audio = ensureBgm();
  applyBgmVolume();
  if (!audio.paused) return;
  const playPromise = audio.play() as Promise<void> | undefined;
  if (playPromise) {
    playPromise.then(
      () => {
        musicUnlocked = true;
      },
      () => {
        musicUnlocked = false;
      },
    );
  } else {
    musicUnlocked = true;
  }
}

export function stopMusic(): void {
  if (bgmAudio) bgmAudio.pause();
  applyBgmVolume();
}

export function setMusicTrack(track: MusicTrack): void {
  if (track === currentTrack) return;
  currentTrack = track;
  if (!bgmAudio) return;
  const wasPlaying = !bgmAudio.paused;
  bgmAudio.pause();
  bgmAudio.src = assetUrl(BGM_TRACKS[track]);
  bgmAudio.currentTime = 0;
  bgmAudio.load();
  applyBgmVolume();
  if (musicEnabled && !document.hidden && (wasPlaying || musicUnlocked)) {
    startMusic();
  }
}

export function playSfx(kind: string, detail?: number | string): void {
  const c = ensureContext();
  if (!c) return;
  sfxStamp = performance.now();
  const t = c.currentTime;

  switch (kind) {
    case "click":
      tone(540, t, 0.065, { type: "sine", gain: 0.24, endFreq: 780, attack: 0.004 });
      break;
    case "nav":
      tone(523.25, t, 0.09, { type: "triangle", gain: 0.22 });
      tone(659.25, t + 0.05, 0.11, { type: "triangle", gain: 0.22 });
      break;
    case "mode":
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f, i) => {
        tone(f, t + i * 0.055, 0.16, { type: "triangle", gain: 0.24 });
      });
      break;
    case "type": {
      const idx =
        typeof detail === "number" && !Number.isNaN(detail)
          ? Math.abs(detail) % DIGIT_SCALE.length
          : 2;
      const freq = DIGIT_SCALE[idx] ?? NOTE.E5;
      tone(freq, t, 0.075, { type: "sine", gain: 0.26, endFreq: freq * 1.06, attack: 0.003 });
      tone(freq * 2, t, 0.04, { type: "triangle", gain: 0.07, attack: 0.003 });
      break;
    }
    case "backspace":
      tone(420, t, 0.06, { type: "sine", gain: 0.18, endFreq: 260, attack: 0.004 });
      break;
    case "select":
      tone(587.33, t, 0.08, { type: "triangle", gain: 0.24, endFreq: 680 });
      break;
    case "deselect":
      tone(493.88, t, 0.07, { type: "triangle", gain: 0.18, endFreq: 392 });
      break;
    case "correct":
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f, i) => {
        tone(f, t + i * 0.06, 0.22, { type: "triangle", gain: 0.26 });
        tone(f * 2, t + i * 0.06, 0.12, { type: "sine", gain: 0.07 });
      });
      break;
    case "match":
      [NOTE.G5, NOTE.B5, NOTE.D6].forEach((f, i) => {
        tone(f, t + i * 0.05, 0.19, { type: "triangle", gain: 0.24 });
      });
      break;
    case "wrong":
      tone(349.23, t, 0.13, { type: "triangle", gain: 0.22, endFreq: 310 });
      tone(261.63, t + 0.11, 0.19, { type: "triangle", gain: 0.22, endFreq: 220 });
      break;
    case "table":
      [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5].forEach((f, i) => {
        tone(f, t + i * 0.04, 0.16, { type: "sine", gain: 0.2 });
      });
      break;
    case "row":
      tone(659.25, t, 0.09, { type: "triangle", gain: 0.2 });
      tone(880, t + 0.045, 0.12, { type: "sine", gain: 0.16 });
      break;
    case "mascot":
      tone(660, t, 0.08, { type: "sine", gain: 0.25, endFreq: 990 });
      tone(880, t + 0.08, 0.11, { type: "sine", gain: 0.22, endFreq: 1180 });
      break;
    case "tick":
      tone(880, t, 0.035, { type: "sine", gain: 0.14, endFreq: 660, attack: 0.002 });
      break;
    case "win": {
      const notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.G5, NOTE.C6];
      const times = [0, 0.08, 0.16, 0.25, 0.37, 0.48];
      notes.forEach((f, i) => {
        const time = times[i] ?? 0;
        tone(f, t + time, i === notes.length - 1 ? 0.42 : 0.18, {
          type: "triangle",
          gain: 0.28,
        });
        tone(f * 2, t + time, 0.16, { type: "sine", gain: 0.08 });
      });
      break;
    }
    default:
      tone(540, t, 0.06, { type: "sine", gain: 0.2, endFreq: 720 });
  }
}

export function duckMusic(ms = 2400): void {
  isDucking = true;
  applyBgmVolume();
  if (duckTimer) clearTimeout(duckTimer);
  duckTimer = setTimeout(() => {
    isDucking = false;
    applyBgmVolume();
  }, ms);
}

export function unduckMusic(): void {
  if (duckTimer) clearTimeout(duckTimer);
  isDucking = false;
  applyBgmVolume();
}

export function isMusicEnabled(): boolean {
  return musicEnabled;
}

export function setMusicEnabled(value: boolean): boolean {
  musicEnabled = !!value;
  writeStorage(STORAGE_KEYS.music, musicEnabled ? "1" : "0");
  if (musicEnabled) {
    startMusic();
  } else {
    stopMusic();
  }
  return musicEnabled;
}

function unlockAudio(): void {
  if (!musicEnabled || musicUnlocked) return;
  ensureContext();
  startMusic();
}

export function initGameAudio(): void {
  if (initialized) return;
  initialized = true;

  const gestureEvents = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  for (const eventName of gestureEvents) {
    window.addEventListener(eventName, unlockAudio, { capture: true, passive: true });
  }

  // Try to start right away (desktop / high media-engagement devices allow it);
  // if the browser blocks autoplay, the gesture listeners above retry on first touch/click.
  ensureBgm();
  unlockAudio();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopMusic();
    } else if (musicEnabled) {
      startMusic();
    }
  });

  // Fallback click sound for any clickable button/section that did not already trigger an SFX.
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const btn = e.target.closest("button, .mascot, .brandmark, .badge, .group");
    if (!btn) return;
    if (performance.now() - sfxStamp < 60) return;
    if (btn.classList.contains("mascot")) {
      playSfx("mascot");
    } else if (btn.classList.contains("badge") && !btn.classList.contains("locked")) {
      playSfx("match");
    } else {
      playSfx("click");
    }
  });
}

export const gameAudio = {
  init: initGameAudio,
  playSfx,
  duckMusic,
  unduckMusic,
  startMusic,
  stopMusic,
  setMusicTrack,
  setMusicEnabled,
  isMusicEnabled,
};
