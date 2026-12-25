// A small lo-fi beat, made from scratch with Web Audio. No files, no samples, and it never repeats exactly.
const BPM = 76;
const STEP = 60 / BPM / 4; // a sixteenth
const SWING = STEP * 0.28;
const AHEAD = 1.2; // seconds scheduled in advance, so background tabs don't stutter

const CHORDS = [
  { root: 41, notes: [57, 60, 64, 67] }, // Fmaj9
  { root: 40, notes: [55, 59, 62, 66] }, // Em9
  { root: 38, notes: [57, 60, 64, 65] }, // Dm9
  { root: 36, notes: [55, 59, 62, 64] }, // Cmaj9
];
const TUNE = [72, 74, 76, 79, 81, 84];
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export class Lofi {
  private out: GainNode;
  private echo: DelayNode;
  private noise: AudioBuffer;
  private timer = 0;
  private step = 0;
  private next = 0;
  private note = 2;

  constructor(private ctx: BaseAudioContext) {
    const squash = ctx.createDynamicsCompressor();
    const warm = ctx.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 3400;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(warm).connect(squash).connect(ctx.destination);

    this.echo = ctx.createDelay(1);
    this.echo.delayTime.value = STEP * 3;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    this.echo.connect(feedback).connect(this.echo);
    feedback.connect(this.out);

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  private tone(type: OscillatorType, freq: number, at: number, peak: number, length: number, to: AudioNode = this.out, attack = 0.008) {
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * 10;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(peak, at + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(amp).connect(to);
    osc.start(at);
    osc.stop(at + length + 0.05);
    return osc;
  }

  private hiss(at: number, peak: number, length: number, type: BiquadFilterType, freq: number) {
    const src = this.ctx.createBufferSource();
    const cut = this.ctx.createBiquadFilter();
    const amp = this.ctx.createGain();
    src.buffer = this.noise;
    cut.type = type;
    cut.frequency.value = freq;
    amp.gain.setValueAtTime(peak, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(cut).connect(amp).connect(this.out);
    src.start(at, Math.random());
    src.stop(at + length + 0.02);
  }

  private kick(at: number, peak = 0.75) {
    const osc = this.tone("sine", 120, at, peak, 0.32, this.out, 0.004);
    osc.frequency.setValueAtTime(120, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.11);
  }

  /** Schedules one sixteenth note. */
  play(step: number, time: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16);
    const chord = CHORDS[bar % CHORDS.length];
    const at = time + (s % 2 ? SWING : 0);

    if (s === 0 || s === 10) {
      const soft = s ? 0.5 : 1;
      chord.notes.forEach((n, i) => {
        const when = at + i * 0.022;
        this.tone("sine", hz(n), when, 0.1 * soft, s ? 1.1 : 2.1);
        this.tone("triangle", hz(n) * 2, when, 0.014 * soft, 0.5);
      });
    }
    if (s === 0 || s === 7 || s === 10) this.tone("triangle", hz(chord.root), at, s ? 0.18 : 0.3, s ? 0.4 : 0.8);
    if (s === 0 || s === 9 || (s === 6 && bar % 2)) this.kick(at, s ? 0.5 : 0.75);
    if (s === 4 || s === 12) {
      this.hiss(at, 0.2, 0.16, "bandpass", 1700);
      this.tone("triangle", 185, at, 0.12, 0.09);
    }
    if (s % 2 === 0) this.hiss(at, s % 4 ? 0.07 : 0.035, 0.05, "highpass", 6000);
    if (Math.random() < 0.35) this.hiss(at + Math.random() * STEP, 0.03, 0.006, "highpass", 2500); // vinyl
    // a loose tune that walks up and down, and rests every fourth bar
    if (bar >= 2 && bar % 4 !== 3 && s % 2 === 0 && Math.random() < 0.34) {
      this.note = Math.max(0, Math.min(TUNE.length - 1, this.note + Math.floor(Math.random() * 3) - 1));
      this.tone("sine", hz(TUNE[this.note]), at, 0.09, 0.7);
      this.tone("sine", hz(TUNE[this.note]), at, 0.05, 0.4, this.echo);
    }
  }

  start() {
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(0.0001, now);
    this.out.gain.linearRampToValueAtTime(0.55, now + 1);
    this.step = 0;
    this.next = now + 0.08;
    const fill = () => {
      while (this.next < this.ctx.currentTime + AHEAD) {
        this.play(this.step++, this.next);
        this.next += STEP;
      }
    };
    fill();
    this.timer = window.setInterval(fill, 200);
  }

  stop() {
    clearInterval(this.timer);
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(0, now + 0.4);
  }

  /** The sound of a made shot. */
  swish() {
    const at = this.ctx.currentTime;
    this.hiss(at, 0.4, 0.28, "bandpass", 2600);
    this.kick(at + 0.42, 0.45);
    this.kick(at + 0.95, 0.25);
  }
}
