// Tiny greyscale drawings. Stage.tsx dithers them down to 1-bit pixels.
// Red channel = ink brightness, green channel = accent brightness.
export type Ctx = CanvasRenderingContext2D;
export type SceneName =
  | "ball" | "scope" | "modules" | "skyline" | "lidar" | "drone" | "voice" | "agents" | "city" | "chart" | "artery";
type Draw = (c: Ctx, w: number, h: number, t: number) => void;

const TAU = Math.PI * 2;
export const ink = (v: number) => `rgb(${Math.round(Math.min(1, Math.max(0, v)) * 255)} 0 0)`;
export const hot = (v: number) => `rgb(0 ${Math.round(Math.min(1, Math.max(0, v)) * 255)} 0)`;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mod = (a: number, b: number) => ((a % b) + b) % b;

function dot(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function line(c: Ctx, stroke: string, width: number, points: [number, number][]) {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
function sky(c: Ctx, w: number, h: number, top: number, bottom: number) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, ink(top));
  g.addColorStop(1, ink(bottom));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

const scope: Draw = (c, w, h, t) => {
  for (let x = 0; x <= w; x += 20) line(c, ink(0.13), 1, [[x, 0], [x, h]]);
  for (let y = 0; y <= h; y += 16) line(c, ink(0.13), 1, [[0, y], [w, y]]);
  const wave = (f: (x: number) => number): [number, number][] =>
    Array.from({ length: w + 1 }, (_, x) => [x, h / 2 + f(x)]);
  const sq = (x: number) => (mod(x * 0.02 - t * 0.35, 1) < 0.5 ? -1 : 1) * h * 0.3;
  line(c, ink(0.5), 2, wave(sq));
  const sum = (x: number) => {
    const a = (x * 0.02 - t * 0.35) * TAU;
    return -(Math.sin(a) + Math.sin(3 * a) / 3 + Math.sin(5 * a) / 5) * h * 0.38;
  };
  line(c, hot(1), 2, wave(sum));
};

const modules: Draw = (c, w, h, t) => {
  // seven modules, lit in dependency order
  const at: [number, number][] = [[0.08, 0.5], [0.29, 0.24], [0.29, 0.76], [0.52, 0.5], [0.73, 0.22], [0.73, 0.78], [0.93, 0.5]];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
  const step = mod(t * 1.5, 9);
  const p = at.map(([x, y]): [number, number] => [x * w, y * h]);
  for (const [a, b] of edges) {
    line(c, ink(0.35), 1, [p[a], p[b]]);
    const k = step - b + 1;
    if (k > 0 && k < 1) dot(c, p[a][0] + (p[b][0] - p[a][0]) * k, p[a][1] + (p[b][1] - p[a][1]) * k, 3, hot(1));
  }
  p.forEach(([x, y], i) => {
    const on = step > i;
    c.fillStyle = "#000";
    c.fillRect(x - 15, y - 10, 30, 20);
    c.fillStyle = on ? ink(0.9) : ink(0.22);
    c.fillRect(x - 14, y - 9, 28, 18);
    c.fillStyle = on ? "#000" : ink(0.5);
    for (let r = 0; r < 3; r++) c.fillRect(x - 10, y - 5 + r * 4, 8 + rnd(i * 5 + r) * 12, 2);
  });
};

const skyline: Draw = (c, w, h, t) => {
  sky(c, w, h, 0.02, 0.42);
  const base = h * 0.8;
  for (let i = 0; i < 34; i++) {
    const x = (i / 34) * w;
    const tall = h * (0.12 + rnd(i) * 0.38) * (1 - Math.abs(i - 17) / 40);
    c.fillStyle = ink(0.04);
    c.fillRect(x, base - tall, w / 34 - 1 + rnd(i + 9) * 4, tall);
    for (let y = base - tall + 3; y < base - 2; y += 4)
      for (let k = 0; k < 2; k++)
        if (rnd(i * 31 + y * 7 + k + Math.floor(t * 0.4 + rnd(i + y)) * 3) > 0.62) {
          c.fillStyle = ink(0.95);
          c.fillRect(x + 2 + k * 4, y, 1.5, 1.5);
        }
  }
  const cx = w * 0.62;
  c.fillStyle = ink(1);
  c.beginPath();
  c.moveTo(cx - 4, base);
  c.lineTo(cx - 1.2, h * 0.3);
  c.lineTo(cx + 1.2, h * 0.3);
  c.lineTo(cx + 4, base);
  c.fill();
  c.fillRect(cx - 7, h * 0.27, 14, 5);
  c.fillRect(cx - 4, h * 0.23, 8, 4);
  c.fillRect(cx - 0.8, h * 0.06, 1.6, h * 0.2);
  if (mod(t, 1.6) < 0.8) dot(c, cx, h * 0.06, 2, hot(1));
  c.fillStyle = "#000";
  c.fillRect(0, base, w, h - base);
  for (let y = base + 2; y < h; y += 3)
    for (let i = 0; i < 26; i++) {
      c.fillStyle = ink(0.5);
      c.fillRect(mod(rnd(i + y * 3) * w + Math.sin(t + y + i) * 4, w), y, 3 + rnd(i * y) * 9, 1);
    }
};

const lidar: Draw = (c, w, h, t) => {
  const horizon = h * 0.24;
  const go = t * 2.2;
  for (let r = 0; r < 26; r++) {
    const z = r + 1 - mod(go * 2, 1);
    if (z < 0.6) continue;
    const y = horizon + (h * 1.35) / z;
    for (let k = -46; k <= 46; k++) {
      const x = w / 2 + (k * w * 0.16) / z;
      if (x < 0 || x > w || y > h) continue;
      c.fillStyle = ink(0.35 + 0.65 * rnd(k * 13 + Math.floor(r + go * 2)));
      c.fillRect(x, y + Math.sin(k * 0.5) * 1.2, 1.4, 1.4);
    }
  }
  for (let i = 9; i >= 0; i--) {
    const z = i * 2.2 + 2.2 - mod(go, 2.2);
    if (z < 0.9) continue;
    const bend = Math.sin((i * 2.2 + go - mod(go, 2.2)) * 0.12 + t * 0.2) * z * z * 0.5;
    const s = (h * 0.62) / z;
    const y = horizon + (h * 1.35) / z;
    for (const side of [-1, 1]) {
      const x = w / 2 + bend + (side * w * 0.42) / z;
      c.fillStyle = hot(1);
      c.beginPath();
      c.moveTo(x, y - s);
      c.lineTo(x + s * 0.38, y);
      c.lineTo(x - s * 0.38, y);
      c.fill();
      c.fillStyle = "#000";
      c.fillRect(x - s * 0.22, y - s * 0.5, s * 0.44, Math.max(1, s * 0.14));
    }
  }
};

const drone: Draw = (c, w, h, t) => {
  const x = w / 2 + Math.sin(t * 0.7) * w * 0.24;
  const y = h * 0.27 + Math.sin(t * 2) * 3;
  const g = c.createLinearGradient(0, y, 0, h);
  g.addColorStop(0, ink(0.55));
  g.addColorStop(1, ink(0.12));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + h * 0.55, h);
  c.lineTo(x - h * 0.55, h);
  c.fill();
  for (let i = 0; i < 12; i++) {
    const px = ((i + 0.5) / 12) * w + Math.sin(t * 0.5 + i * 2) * 6;
    const seen = Math.abs(px - x) < h * 0.42;
    const top = h - 17;
    c.fillStyle = ink(seen ? 1 : 0.45);
    dot(c, px, top + 2, 2.4, ink(seen ? 1 : 0.45));
    c.fillRect(px - 2, top + 5, 4, 6);
    c.fillRect(px - 2, top + 11, 1.5, 4);
    c.fillRect(px + 0.5, top + 11, 1.5, 4);
    if (seen) {
      c.strokeStyle = hot(1);
      c.lineWidth = 1;
      c.strokeRect(Math.round(px) - 6.5, top - 3.5, 13, 20);
    }
  }
  line(c, ink(1), 3, [[x - 21, y - 3], [x + 21, y - 3]]);
  c.fillStyle = ink(1);
  c.fillRect(x - 8, y - 7, 16, 9);
  dot(c, x, y + 2, 3.5, hot(1));
  for (const s of [-21, 21]) {
    c.fillRect(x + s - 1, y - 9, 2, 7);
    const span = 14 * Math.abs(Math.cos(t * 24 + s));
    c.fillStyle = ink(0.45);
    c.fillRect(x + s - 14, y - 10, 28, 1.5);
    c.fillStyle = ink(1);
    c.fillRect(x + s - span, y - 10, span * 2, 1.5);
  }
};

const voice: Draw = (c, w, h, t) => {
  // you speak, then your older self answers in the accent colour
  const turn = mod(t / 2.6, 2);
  const step = 5;
  for (let x = 2; x < w; x += step) {
    const u = x / w;
    const env = Math.sin(Math.PI * u) ** 0.7 * Math.abs(Math.sin(turn * Math.PI)) ** 0.5;
    const n = Math.abs(Math.sin(x * 0.11 + t * 5) * 0.6 + Math.sin(x * 0.047 - t * 3.1) * 0.5 + Math.sin(x * 0.31 + t * 8) * 0.25);
    const a = 2 + env * n * h * 0.42;
    c.fillStyle = turn < 1 ? ink(1) : hot(1);
    c.fillRect(x, h / 2 - a, 3, a * 2);
  }
};

const agents: Draw = (c, w, h, t) => {
  const mx = w / 2;
  const my = h / 2;
  const price = 0.5 + 0.28 * Math.sin(t * 0.6) + 0.08 * Math.sin(t * 2.3);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + t * 0.12;
    const x = mx + Math.cos(a) * w * 0.4;
    const y = my + Math.sin(a) * h * 0.38;
    line(c, ink(0.28), 1, [[x, y], [mx, my]]);
    const k = mod(t * 0.7 + rnd(i) * 3, 1.6);
    if (k < 1) dot(c, x + (mx - x) * k, y + (my - y) * k, 2.4, hot(1));
    dot(c, x, y, 5.5 + rnd(i) * 3, ink(0.55 + rnd(i + 4) * 0.45));
    c.fillStyle = "#000";
    c.fillRect(x - 3, y - 1.5, 2, 2);
    c.fillRect(x + 1, y - 1.5, 2, 2);
  }
  const r = h * 0.25;
  dot(c, mx, my, r + 3, "#000");
  dot(c, mx, my, r, ink(0.2));
  c.fillStyle = ink(1);
  c.beginPath();
  c.moveTo(mx, my);
  c.arc(mx, my, r, -Math.PI / 2, -Math.PI / 2 + TAU * price);
  c.fill();
};

const city: Draw = (c, w, h, t) => {
  sky(c, w, h, 0.0, 0.2);
  for (const layer of [0, 1]) {
    const bw = layer ? 26 : 17;
    const off = t * (layer ? 9 : 4);
    const first = Math.floor(off / bw);
    for (let i = first; i <= first + w / bw + 1; i++) {
      const x = i * bw - off;
      const building = rnd(i + layer * 99);
      let tall = h * (layer ? 0.2 + building * 0.45 : 0.35 + building * 0.5);
      const growing = layer === 1 && mod(i, 6) === 2;
      if (growing) tall = h * (0.1 + 0.55 * mod(t * 0.12 + building, 1));
      const y = h - 9 - tall;
      c.fillStyle = "#000";
      c.fillRect(x - 1, y - 1, bw, tall + 1);
      c.fillStyle = ink(layer ? 0.3 : 0.16);
      c.fillRect(x, y, bw - 3, tall);
      c.fillStyle = ink(layer ? 0.62 : 0.3);
      c.fillRect(x + bw - 8, y, 5, tall);
      if (growing) {
        line(c, hot(1), 1.5, [[x + 6, y], [x + 6, y - 14], [x + 22, y - 14], [x + 22, y - 8]]);
      }
      for (let wy = 4; wy < tall - 3; wy += 5)
        for (let k = 0; k < (layer ? 3 : 2); k++)
          if (rnd(i * 17 + wy * 3 + k + Math.floor(t * 0.5 + rnd(wy + i))) > 0.55) {
            c.fillStyle = ink(1);
            c.fillRect(x + 3 + k * 5, y + wy, 2, 2);
          }
    }
  }
  c.fillStyle = "#000";
  c.fillRect(0, h - 9, w, 9);
  line(c, ink(0.5), 1, [[0, h - 8.5], [w, h - 8.5]]);
  for (let i = 0; i < 16; i++) {
    const dir = i % 2 ? 1 : -1;
    c.fillStyle = dir > 0 ? hot(1) : ink(1);
    c.fillRect(mod(rnd(i) * w + dir * t * (24 + rnd(i + 3) * 30), w), h - (dir > 0 ? 5 : 2.5), 5, 1.6);
  }
};

const chart: Draw = (c, w, h, t) => {
  const days = 64;
  const run = Math.floor(t / 9);
  const now = Math.min(days - 1, mod(t, 9) * 9);
  const price = (d: number) => {
    let v = 0;
    for (let k = 1; k < 6; k++) v += Math.sin(d * 0.09 * k + rnd(run * 7 + k) * TAU) / k;
    return h * (0.48 - v * 0.17);
  };
  for (let y = 0; y < h; y += 16) line(c, ink(0.14), 1, [[0, y], [w, y]]);
  const bw = w / days;
  for (let d = 0; d <= now; d++) {
    const y = price(d);
    const g = c.createLinearGradient(0, y, 0, h);
    g.addColorStop(0, ink(0.6));
    g.addColorStop(1, ink(0));
    c.fillStyle = g;
    c.fillRect(d * bw, y, bw + 0.5, h - y);
    c.fillStyle = ink(1);
    c.fillRect(d * bw, y - 1, bw + 0.5, 2);
    if (d > 2 && price(d - 1) >= price(d - 2) && price(d) < price(d - 1)) dot(c, d * bw, y + 8, 3, hot(1));
  }
  const x = now * bw;
  line(c, ink(0.5), 1, [[x, 0], [x, h]]);
  dot(c, x, price(now), 4, hot(1));
};

const artery: Draw = (c, w, h, t) => {
  const mid = (x: number) => h * 0.55 + Math.sin(x * 0.018 + 0.5) * h * 0.1;
  const tube = (pts: [number, number][], r: number) => {
    c.lineCap = "round";
    for (let k = 0; k < 5; k++) line(c, ink(0.16 + k * 0.17), r * 2 * (1 - k * 0.2), pts);
  };
  const main: [number, number][] = [];
  for (let x = -10; x <= w + 10; x += 5) main.push([x, mid(x)]);
  const roots = [0.14, 0.31, 0.47, 0.66, 0.84];
  roots.forEach((u, i) => {
    const x = u * w;
    const up = i % 2 ? 1 : -1;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 10; k++) pts.push([x + k * k * 0.32 * (i % 3 ? 1 : -1), mid(x) + up * k * h * 0.062]);
    tube(pts, 4.5 + rnd(i) * 2);
  });
  tube(main, h * 0.15);
  c.lineCap = "butt";
  for (let i = 0; i < 22; i++) {
    const x = mod(rnd(i) * w + t * 34, w);
    dot(c, x, mid(x) + (rnd(i + 50) - 0.5) * h * 0.2, 1.6, "#000");
  }
  const found = mod(t * 1.3, roots.length + 2);
  roots.forEach((u, i) => {
    if (found < i) return;
    const x = u * w;
    const pop = Math.min(1, (found - i) * 3);
    c.strokeStyle = hot(1);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, mid(x) + (i % 2 ? 1 : -1) * h * 0.16, 14 - 5 * pop, 0, TAU);
    c.stroke();
  });
};

export const scenes: Record<Exclude<SceneName, "ball">, Draw> = {
  scope, modules, skyline, lidar, drone, voice, agents, city, chart, artery,
};

/** Dribbles under the cursor. Click to shoot. */
export class Ball {
  made = 0;
  onScore: ((x: number, y: number) => void) | null = null;
  private x = -1;
  private y = 0;
  private spin = 0;
  private last = 0;
  private shot: { t0: number; x: number; y: number; scored: boolean } | null = null;
  private sprite: HTMLCanvasElement | null = null;

  shoot(t: number) {
    if (this.shot || this.x < 0) return;
    this.shot = { t0: t, x: this.x, y: this.y, scored: false };
  }

  draw(c: Ctx, w: number, h: number, t: number, aim: number | null) {
    const dt = Math.min(0.05, Math.max(0, t - this.last));
    this.last = t;
    const u = Math.min(h, w * 0.4); // keeps the ball in proportion on tall screens
    const r = u * 0.2;
    const floor = h - 5;
    const half = r * 1.25;
    const rim = { x: Math.min(w * 0.85, w - half - 14), y: floor - u * 0.62, half };
    if (this.x < 0) this.x = w * 0.28;

    let swish = 0;
    if (this.shot) {
      const s = this.shot;
      const flight = 0.95;
      const u = (t - s.t0) / flight;
      if (u < 1) {
        this.x = s.x + (rim.x - s.x) * u;
        // peak just inside the frame
        const lift = Math.max(h * 0.1, (s.y + rim.y) / 2 - r * 1.15 - Math.max(0, rim.y - u * 0.62));
        this.y = s.y + (rim.y - s.y) * u - 4 * lift * u * (1 - u);
        this.spin -= dt * 9;
      } else {
        if (!s.scored) {
          s.scored = true;
          this.made++;
          this.onScore?.(rim.x, rim.y);
        }
        const f = t - s.t0 - flight;
        const drop = floor - r - rim.y;
        const fall = 0.42;
        this.x = rim.x - Math.max(0, f - fall) * w * 0.12;
        if (f < fall) this.y = rim.y + drop * (f / fall) ** 2;
        else this.y = floor - r - Math.abs(Math.sin((f - fall) * 5.2)) * u * 0.32 * Math.max(0, 1 - (f - fall) * 0.55);
        this.spin -= dt * 4;
        swish = f < 0.5 ? Math.sin((f / 0.5) * Math.PI) : 0;
        if (f > 1.5) this.shot = null;
      }
    } else {
      const to = Math.min(w * 0.72, Math.max(r + 4, aim ?? w * 0.28));
      const move = (to - this.x) * Math.min(1, dt * 4);
      this.x += move;
      this.spin += move / r + dt * 0.7;
      this.y = floor - r - Math.abs(Math.sin(t * 3.6)) * u * 0.42;
    }

    // floor and shadow
    line(c, ink(0.55), 1, [[0, floor + 1.5], [w, floor + 1.5]]);
    const near = 1 - Math.min(1, Math.max(0, (floor - r - this.y) / h));
    c.fillStyle = ink(0.45);
    c.fillRect(this.x - r * near, floor + 3, r * 2 * near, 2);

    // backboard, pole, back of the rim
    c.fillStyle = ink(0.25);
    c.fillRect(rim.x + rim.half + 9, rim.y - u * 0.02, 4, floor - rim.y);
    c.fillStyle = ink(1);
    c.fillRect(rim.x + rim.half + 5, rim.y - u * 0.31, 4, u * 0.37);
    c.fillStyle = hot(1);
    c.fillRect(rim.x + rim.half, rim.y - 1, 6, 2);
    this.sphere(c, r);
    this.net(c, rim, u, swish, 1);
    c.fillStyle = hot(1);
    c.fillRect(rim.x - rim.half, rim.y - 1, rim.half * 2, 2.5);
  }

  private net(c: Ctx, rim: { x: number; y: number; half: number }, h: number, swish: number, v: number) {
    const deep = h * (0.25 + swish * 0.07);
    const rows = 4;
    const n = 6;
    const knot = (row: number, k: number): [number, number] => {
      const u = row / rows;
      const wide = rim.half * (1 - (0.45 - swish * 0.25) * u);
      return [rim.x + ((Math.min(n, Math.max(0, k)) / n) * 2 - 1) * wide, rim.y + deep * u];
    };
    // diamonds: each cord steps half a knot sideways per row
    for (let row = 0; row < rows; row++)
      for (let k = row % 2; k <= n; k += 2) {
        line(c, ink(v), 1, [knot(row, k), knot(row + 1, k - 1)]);
        line(c, ink(v), 1, [knot(row, k), knot(row + 1, k + 1)]);
      }
  }

  private sphere(c: Ctx, r: number) {
    const size = Math.ceil(r * 2) + 2;
    this.sprite ??= document.createElement("canvas");
    const s = this.sprite;
    if (s.width !== size) s.width = s.height = size;
    const g = s.getContext("2d");
    if (!g) return;
    const img = g.createImageData(size, size);
    const cos = Math.cos(this.spin);
    const sin = Math.sin(this.spin);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5 - size / 2) / r;
        const y = (j + 0.5 - size / 2) / r;
        const d = x * x + y * y;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        // roll, then tilt so the seams read as 3D
        const a = x * cos + y * sin;
        const b = y * cos - x * sin;
        const p = a * 0.86 + z * 0.51;
        const q = z * 0.86 - a * 0.51;
        const seam = Math.min(Math.abs(p), Math.abs(b), Math.abs(Math.hypot(q * 0.9, b) - 0.62) * 0.9);
        const light = Math.max(0, -x * 0.5 - y * 0.62 + z * 0.6);
        const k = (j * size + i) * 4;
        img.data[k + 1] = seam < 0.055 ? 0 : 255 * Math.min(1, 0.26 + light * 0.95);
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    c.drawImage(s, Math.round(this.x - size / 2), Math.round(this.y - size / 2));
  }
}
