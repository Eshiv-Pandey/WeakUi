// Soft procedural Web Audio cardstock sounds for paper folds, tab presses, and wave ripples.

type SoundKind = "fold" | "tab" | "splash";

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let unlocked = false;
let lastFoldAt = 0;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioCtx) return audioCtx;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor();
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Pink-ish weighted noise for a warmer paper fiber sound instead of harsh static.
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.14) * 0.85;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function unlockPaperAudio(): void {
  if (unlocked) return;
  const ctx = getContext();
  if (!ctx) return;
  unlocked = true;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

export function playPaperSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled || !unlocked) return;
  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  if (kind === "fold") {
    if (now - lastFoldAt < 0.14) return;
    lastFoldAt = now;
  }

  try {
    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";

    const gain = ctx.createGain();
    if (kind === "fold") {
      // Soft cardstock slide behind a paper crease.
      filter.frequency.setValueAtTime(820, now);
      filter.frequency.exponentialRampToValueAtTime(2150, now + 0.09);
      filter.Q.setValueAtTime(1.4, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.13);
    } else if (kind === "tab") {
      // Short tactile paper tab press click.
      filter.frequency.setValueAtTime(1450, now);
      filter.frequency.exponentialRampToValueAtTime(640, now + 0.05);
      filter.Q.setValueAtTime(2.2, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.07);
    } else {
      // Gentle paper splash when a fish leaps over the boat.
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.06);
      filter.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      filter.Q.setValueAtTime(1.1, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.2);
    }
  } catch {
    // Ignore audio scheduling errors in restricted browser environments.
  }
}
