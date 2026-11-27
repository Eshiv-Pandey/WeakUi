import { acquireCreativeAudio } from "./creative-audio";

// A spring tooth strikes first. The bolt drops into place after the wheel settles.
function dialSample(context: AudioContext) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.24), context.sampleRate);
  const samples = buffer.getChannelData(0);
  let previousNoise = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / context.sampleRate;
    const noise = Math.random() * 2 - 1;
    const edge = (noise - previousNoise) * 0.5;
    previousNoise = noise;
    const tooth = 0.23 * edge * Math.exp(-t * 520)
      + 0.14 * Math.sin(2 * Math.PI * 2240 * t) * Math.exp(-t * 180)
      + 0.09 * Math.sin(2 * Math.PI * 963 * t) * Math.exp(-t * 110);
    const drop = t - 0.12;
    const bolt = drop < 0 ? 0 : Math.min(1, drop * 1500) * (
      0.08 * edge * Math.exp(-drop * 160)
      + 0.16 * Math.sin(2 * Math.PI * 192 * drop) * Math.exp(-drop * 62)
      + 0.08 * Math.sin(2 * Math.PI * 471 * drop) * Math.exp(-drop * 88)
    );
    samples[i] = tooth * Math.min(1, t * 2400) + bolt;
  }
  return buffer;
}

export function createWheelSelectSound() {
  const lease = acquireCreativeAudio();
  if (!lease) return null;
  const { context } = lease;
  const sample = dialSample(context);
  let current: AudioBufferSourceNode | undefined;
  let revision = 0;
  const stop = () => {
    if (current) {
      current.stop();
      current.disconnect();
      current = undefined;
    }
  };
  return {
    play() {
      const requested = ++revision;
      stop();
      const strike = () => {
        if (revision !== requested || context.state !== "running") return;
        const source = context.createBufferSource();
        source.buffer = sample;
        source.connect(context.destination);
        source.onended = () => {
          source.disconnect();
          if (current === source) current = undefined;
        };
        current = source;
        source.start();
      };
      if (context.state === "running") strike();
      else void context.resume().then(strike).catch(() => {});
    },
    destroy() {
      revision++;
      stop();
      lease.release();
    },
  };
}
