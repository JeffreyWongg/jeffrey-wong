// Tiny synthesised sound kit — no audio files, everything is built from oscillators and noise.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
try {
  if (typeof window !== "undefined") muted = localStorage.getItem("sound") === "off";
} catch {}
const listeners = new Set<() => void>();
export const subscribeMuted = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
let noiseBuf: AudioBuffer | null = null;
let lastHover = 0;

export function initAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      const len = ctx.sampleRate;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function setMuted(m: boolean) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
  try {
    localStorage.setItem("sound", m ? "off" : "on");
  } catch {}
  listeners.forEach((fn) => fn());
}
export const isMuted = () => muted;

function tone(
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
  vol: number,
  delay = 0
) {
  if (!ctx || !master || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(
  filter: BiquadFilterType,
  f0: number,
  f1: number,
  dur: number,
  vol: number,
  delay = 0,
  q = 1
) {
  if (!ctx || !master || !noiseBuf || muted) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t);
  s.stop(t + dur + 0.05);
}

export const sfx = {
  click: () => tone("square", 620, 300, 0.07, 0.08),
  hover: () => {
    const n = performance.now();
    if (n - lastHover < 90) return;
    lastHover = n;
    tone("sine", 880, 1040, 0.04, 0.05);
  },
  pop: () => {
    tone("sine", 360, 760, 0.12, 0.14);
  },
  whoosh: () => noise("bandpass", 250, 2200, 0.95, 0.5, 0, 0.8),
  scribble: () => {
    for (let i = 0; i < 5; i++) noise("bandpass", 2200 + i * 300, 1800, 0.07, 0.12, i * 0.05, 2);
  },
  bounce: () => {
    tone("sine", 150, 55, 0.14, 0.4);
    noise("lowpass", 900, 200, 0.06, 0.1);
  },
  release: () => noise("bandpass", 600, 1400, 0.18, 0.14),
  rim: () => {
    tone("triangle", 880, 860, 0.35, 0.1);
    tone("triangle", 1320, 1300, 0.25, 0.05);
  },
  swish: () => {
    noise("highpass", 5200, 2600, 0.5, 0.35, 0, 0.5);
    tone("sine", 520, 780, 0.2, 0.08, 0.05);
  },
  cheer: () => {
    noise("bandpass", 700, 1500, 1.1, 0.18, 0.1, 0.6);
    tone("triangle", 523, 523, 0.12, 0.08, 0.05);
    tone("triangle", 659, 659, 0.12, 0.08, 0.15);
    tone("triangle", 784, 784, 0.22, 0.09, 0.25);
  },
  talk: () => tone("square", 170 + Math.random() * 90, 150, 0.035, 0.03),
  send: () => tone("sine", 700, 1000, 0.08, 0.1),
  reply: () => {
    tone("sine", 900, 900, 0.06, 0.08);
    tone("sine", 1200, 1200, 0.09, 0.08, 0.07);
  },
};
