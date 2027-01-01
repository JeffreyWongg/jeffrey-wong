import { ballShade } from "./ball";
import { site } from "./content";
import { letter } from "./floor";
// Tiny greyscale drawings. Stage.tsx dithers them down to 1-bit pixels.
// Red channel = ink brightness, green channel = accent brightness.
export type Ctx = CanvasRenderingContext2D;
export type SceneName =
  | "ball" | "campus" | "globe" | "routes" | "modules" | "skyline" | "lidar" | "drone" | "future" | "music" | "trophy" | "gym" | "chess" | "airball" | "bridge" | "agents" | "city" | "chart" | "artery" | "reel" | "room" | "mail" | "waterloo" | "cursor" | "western" | "chud" | "crowd" | "printer" | "welcome";
type Draw = (c: Ctx, w: number, h: number, t: number) => void;

const TAU = Math.PI * 2;
export const ink = (v: number) => `rgb(${Math.round(Math.min(1, Math.max(0, v)) * 255)} 0 0)`;
export const hot = (v: number) => `rgb(0 ${Math.round(Math.min(1, Math.max(0, v)) * 255)} 0)`;
// On light paper, ink is dark. People would come out as negatives, so their tones flip.
let paper = false;
export const setPaper = (light: boolean) => {
  paper = light;
};
const tone = (v: number) => ink(paper ? 1 - v : v);
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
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

/** U of T: University College, Convocation Hall and Robarts, with the CN Tower behind. */
const campus: Draw = (c, w, h, t) => {
  const u = Math.min(h / 112, w / 350);
  const floor = h - Math.max(4, 10 * u);
  const X = (x: number) => w / 2 + x * u;
  const Y = (y: number) => floor - y * u;
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(X(x), Y(y + bh), bw * u, bh * u);
  };
  const shape = (fill: string, points: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
    c.fill();
  };
  const arch = (x: number, y: number, aw: number, ah: number) => {
    box(x, y, aw, ah - aw / 2, "#000");
    dot(c, X(x + aw / 2), Y(y + ah - aw / 2), (aw / 2) * u, "#000");
  };

  // cn tower, far away
  shape(ink(0.4), [[49, 0], [51.4, 66], [53.6, 66], [56, 0]]);
  shape(ink(0.4), [[46, 68], [48, 64], [57, 64], [59, 68], [57, 72], [48, 72]]);
  box(51.8, 72, 1.4, 21, ink(0.4));
  if (mod(t, 1.6) < 0.8) dot(c, X(52.5), Y(93), Math.max(1.2, 1.4 * u), hot(1));

  // university college
  for (const x of [-172, -98]) {
    box(x, 0, 52, 27, ink(0.72));
    shape(ink(0.34), [[x - 2, 27], [x + 5, 41], [x + 47, 41], [x + 54, 27]]);
    for (let i = 0; i < 5; i++) {
      arch(x + 4 + i * 9.6, 4, 5, 9);
      arch(x + 4 + i * 9.6, 16, 5, 8);
    }
  }
  box(-122, 0, 26, 58, ink(0.95));
  for (const x of [-124, -99]) {
    box(x, 0, 5, 63, ink(0.8));
    shape(ink(0.4), [[x - 1, 63], [x + 2.5, 73], [x + 6, 63]]);
  }
  shape(ink(0.4), [[-119, 58], [-109, 80], [-99, 58]]);
  arch(-115, 0, 12, 18);
  arch(-116, 25, 5, 13);
  arch(-107, 25, 5, 13);
  arch(-112, 43, 6, 11);
  box(-109.6, 79, 1.2, 16, ink(0.9));
  const wave = (k: number) => Math.sin(t * 4 - k * 1.4) * 1.6 * k;
  shape(hot(1), [[-108.4, 95], [-101, 95 + wave(0.6)], [-94, 94 + wave(1)], [-94, 86 + wave(1)], [-101, 87 + wave(0.6)], [-108.4, 87]]);

  // convocation hall
  c.save();
  c.beginPath();
  c.rect(0, 0, w, Y(43));
  c.clip();
  c.translate(X(3), Y(43));
  c.scale(1, 0.72);
  dot(c, 0, 0, 33 * u, ink(0.6));
  c.restore();
  for (const k of [-0.75, -0.4, 0, 0.4, 0.75])
    line(c, "#000", 1, Array.from({ length: 9 }, (_, i): [number, number] => {
      const a = (i / 8) * (Math.PI / 2);
      return [X(3 + 33 * k * Math.cos(a)), Y(43 + 23.5 * Math.sin(a))];
    }));
  box(-1, 66, 8, 6, ink(0.95));
  shape(ink(0.95), [[-3, 72], [3, 78], [9, 72]]);
  box(-32, 36, 70, 7, ink(0.95));
  box(-36, 0, 78, 36, ink(0.3));
  box(-39, 32, 84, 4, ink(1));
  for (let i = 0; i < 10; i++) box(-36 + i * 8.2, 4, 4, 28, ink(1));
  box(-41, 0, 88, 3.4, ink(0.85));

  // robarts, the concrete one
  shape(ink(0.78), [[74, 0], [74, 38], [66, 48], [66, 70], [84, 80], [142, 80], [160, 70], [160, 48], [152, 38], [152, 0]]);
  for (let y = 50; y < 76; y += 7) box(70, y, 86, 2, "#000");
  for (let i = 0; i < 9; i++) box(79 + i * 8.2, 8, 3, 32, "#000");
  box(105, 0, 16, 90, ink(1));
  for (let y = 10; y < 86; y += 9) box(111.5, y, 3, 5, "#000");
  box(154, 0, 18, 42, ink(0.6));
  for (let y = 6; y < 38; y += 8) box(157, y, 12, 2.5, "#000");

  // the lawn, and people late for class
  line(c, ink(0.9), 1, [[0, floor + 0.5], [w, floor + 0.5]]);
  for (let x = 3; x < w; x += 7) if (rnd(x) > 0.45) {
    c.fillStyle = ink(0.5);
    c.fillRect(x, floor + 3 + rnd(x + 1) * (h - floor - 4), 2, 1);
  }
  for (let i = 0; i < 6; i++) {
    const pace = (i % 2 ? 1 : -1) * (5 + rnd(i) * 6);
    const x = mod(rnd(i + 4) * w + t * pace, w + 20) - 10;
    const step = Math.sin(t * 9 + i) * 1.6;
    const size = Math.max(1, 1.1 * u);
    const shade = i === 2 ? hot(1) : ink(1);
    c.fillStyle = "#000";
    c.fillRect(x - 3 * size, floor - 10 * size, 6 * size, 10 * size);
    dot(c, x, floor - 8 * size, 1.5 * size, shade);
    line(c, shade, 2 * size, [[x, floor - 6.5 * size], [x, floor - 3 * size]]);
    line(c, shade, size, [[x + step * size, floor], [x, floor - 3 * size], [x - step * size, floor]]);
  }
};

/** A spinning globe with a trip drawn across it. */
const globe: Draw = (c, w, h, t) => {
  const r = h * 0.46;
  const cx = w / 2;
  const cy = h / 2;
  dot(c, cx, cy, r, ink(0.12));
  const at = (lat: number, lon: number): [number, number, number] => {
    const y = Math.sin(lat);
    const x = Math.cos(lat) * Math.sin(lon);
    const z = Math.cos(lat) * Math.cos(lon);
    return [cx + x * r, cy - (y * 0.94 + z * -0.34) * r * 0.99, z * 0.94 + y * 0.34];
  };
  const trace = (stroke: string, width: number, points: [number, number, number][]) => {
    for (let i = 1; i < points.length; i++) if (points[i][2] > 0 && points[i - 1][2] > 0) line(c, stroke, width, [[points[i - 1][0], points[i - 1][1]], [points[i][0], points[i][1]]]);
  };
  const steps = Array.from({ length: 41 }, (_, i) => i / 40);
  for (let i = 0; i < 12; i++) trace(ink(0.6), 1, steps.map((k) => at((k - 0.5) * Math.PI, (i / 12) * TAU + t * 0.25)));
  for (let i = -2; i <= 2; i++) trace(ink(0.6), 1, steps.map((k) => at(i * 0.5, k * TAU)));
  c.strokeStyle = ink(1);
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(cx, cy, r, 0, TAU);
  c.stroke();
  const stops: [number, number][] = [[0.85, -0.95], [0.95, -0.5], [0.7, -0.1], [0.78, 0.35], [0.62, 0.8]];
  const go = mod(t * 0.9, stops.length + 1);
  stops.forEach(([lat, lon], i) => {
    if (i > go) return;
    const p = at(lat, lon);
    if (i) {
      const from = stops[i - 1];
      trace(hot(1), 2, steps.map((k) => at(from[0] + (lat - from[0]) * k + Math.sin(k * Math.PI) * 0.12, from[1] + (lon - from[1]) * k)));
    }
    dot(c, p[0], p[1], 3, hot(1));
  });
};

/** Four routes racing across the same map. */
const routes: Draw = (c, w, h, t) => {
  for (let x = 6; x < w; x += 22) line(c, ink(0.16), 1, [[x, 0], [x + h * 0.2, h]]);
  for (let y = 6; y < h; y += 14) line(c, ink(0.16), 1, [[0, y], [w, y]]);
  const x0 = w * 0.1;
  const x1 = w * 0.9;
  const mid = h / 2;
  const paths: [number, number][][] = [
    [[0, 0], [0.18, -0.38], [0.62, -0.38], [0.8, 0], [1, 0]],
    [[0, 0], [0.3, -0.13], [0.55, -0.13], [0.72, 0], [1, 0]],
    [[0, 0], [0.24, 0.16], [0.66, 0.16], [0.82, 0], [1, 0]],
    [[0, 0], [0.12, 0.38], [0.5, 0.38], [0.76, 0], [1, 0]],
  ];
  const clock = mod(t * 0.28, 1.35);
  paths.forEach((path, i) => {
    const p = path.map(([x, y]): [number, number] => [x0 + (x1 - x0) * x, mid + y * h]);
    line(c, i === 1 ? hot(1) : ink(0.75), i === 1 ? 2.5 : 1.5, p);
    const x = Math.min(1, clock * (1 - Math.abs(i - 1) * 0.16));
    const k = Math.max(1, path.findIndex((q) => q[0] >= x));
    const f = (x - path[k - 1][0]) / (path[k][0] - path[k - 1][0]);
    const px = p[k - 1][0] + (p[k][0] - p[k - 1][0]) * f;
    const py = p[k - 1][1] + (p[k][1] - p[k - 1][1]) * f;
    dot(c, px, py, 5, "#000");
    dot(c, px, py, 3.5, i === 1 ? hot(1) : ink(1));
  });
  for (const x of [x0, x1]) {
    dot(c, x, mid, 6, ink(1));
    dot(c, x, mid, 3, "#000");
  }
};

/** Futurify: a frontend rides in, the AI reads it, and it comes out as a backend that slots into a rack of seven. */
const modules: Draw = (c, w, h, t) => {
  const u = h / 60;
  const floor = h * 0.8;
  const EVERY = 1.15; // seconds between two modules
  const LIVE = 2.6; // how long the full rack runs before the next one
  const LOOP = 7 * EVERY + LIVE;
  const rackX = w - 74 * u;
  const rackW = 40 * u;
  const mill = Math.min(w * 0.4, rackX - 62 * u); // the middle of the machine
  const now = mod(t, LOOP);
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x, y, bw, bh);
  };
  const face = (fill: string, points: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };

  // the belt
  const speed = 34 * u;
  box(0, floor, rackX - 6 * u, 1.4, ink(1));
  box(0, floor + 5 * u, rackX - 6 * u, 1.2, ink(0.6));
  for (let x = mod(t * speed, 9 * u) - 9 * u; x < rackX - 8 * u; x += 9 * u) dot(c, x + 4 * u, floor + 3 * u, 1.3 * u, ink(0.7));

  // a page of someone's frontend
  const page = (x: number) => {
    const [pw, ph] = [27 * u, 22 * u];
    const [l, top] = [x - pw / 2, floor - ph - 1];
    box(l, top, pw, ph, ink(1));
    box(l + 1.2, top + 5 * u, pw - 2.4, ph - 5 * u - 1.2, "#000");
    for (let i = 0; i < 3; i++) box(l + (2 + i * 3.4) * u, top + 1.6 * u, 1.8 * u, 1.8 * u, "#000");
    box(l + 3 * u, top + 8 * u, 9 * u, 10 * u, ink(0.5));
    for (let i = 0; i < 3; i++) box(l + 14.5 * u, top + (8 + i * 3.6) * u, (i === 1 ? 6 : 9.5) * u, 1.7 * u, ink(0.85));
  };
  // the same thing as a backend: a server with some depth to it
  const server = (x: number, bottom: number, size: number) => {
    const [sw, sh, d] = [22 * u * size, 15 * u * size, 5 * u * size];
    const [l, top] = [x - sw / 2 - d / 2, bottom - sh];
    face(ink(0.95), [[l, top], [l + d, top - d], [l + sw + d, top - d], [l + sw, top]]);
    face(ink(0.28), [[l + sw, top], [l + sw + d, top - d], [l + sw + d, bottom - d], [l + sw, bottom]]);
    box(l, top, sw, sh, ink(0.62));
    for (let i = 0; i < 3; i++) {
      box(l + 2 * u * size, top + (2.2 + i * 4.2) * u * size, sw - 4 * u * size, 2.6 * u * size, "#000");
      box(l + 3 * u * size, top + (2.7 + i * 4.2) * u * size, 3 * u * size, 1.6 * u * size, hot(1));
    }
  };

  const shelf = (i: number) => floor + 4 * u - i * 6.6 * u; // the bottom of slot i, from the floor up
  let scanning = 0;
  for (const cycle of [0, 1, 2])
    for (let i = 0; i < 7; i++) {
      const left = cycle * LOOP + (i + 1) * EVERY - now; // seconds until it's in the rack
      if (left <= 0) continue;
      const x = rackX - 15 * u - (left - 0.4) * speed;
      if (x < -20 * u) continue;
      if (left < 0.4) {
        // up and into its slot
        const k = 1 - left / 0.4;
        const y = floor - 1 + (shelf(i) - floor) * k - Math.sin(k * Math.PI) * 10 * u;
        server(rackX - 15 * u + (15 * u + rackW / 2) * k, y, 1 - k * 0.55);
      } else if (x < mill) page(x);
      else server(x, floor - 1, 1);
      scanning = Math.max(scanning, 1 - Math.abs(x - mill) / (20 * u));
    }

  // the machine, with a spark for a brain
  const [mw, mh] = [42 * u, 43 * u];
  const [ml, mt] = [mill - mw / 2, floor - mh];
  box(ml - 1, mt - 1, mw + 2, mh + 1, "#000");
  box(ml, mt, mw, mh, ink(0.2));
  box(ml, mt, mw, 2.4 * u, ink(1));
  box(ml, mt, 1.6, mh, ink(1));
  box(ml + mw - 1.6, mt, 1.6, mh, ink(1));
  const sweep = mt + 6 * u + (Math.sin(t * 5) * 0.5 + 0.5) * (mh - 12 * u);
  box(ml + 4 * u, mt + 6 * u, mw - 8 * u, mh - 10 * u, "#000");
  // lines of code go by behind it
  for (let i = 0; i < 9; i++) {
    const y = mt + 7 * u + mod(i * 4 * u + t * 13 * u, mh - 14 * u);
    box(ml + (6 + (i % 3) * 2.5) * u, y, (7 + rnd(i) * 17) * u, 1.4 * u, ink(0.42));
  }
  const r = (9 + scanning * 4 + Math.sin(t * 6) * 0.8) * u;
  const [sx, sy] = [mill, mt + mh * 0.46];
  dot(c, sx, sy, r * 0.75, "#000");
  c.fillStyle = hot(1);
  c.beginPath();
  c.moveTo(sx, sy - r);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4;
    c.quadraticCurveTo(sx, sy, sx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  c.fill();
  if (scanning > 0) box(ml + 2, sweep, mw - 4, 1.8, hot(1));

  // the rack
  const full = clamp01((now - 7 * EVERY) / 0.25);
  const top = shelf(6) - 9 * u;
  box(rackX - 2.5 * u, top, rackW + 5 * u, floor + 7 * u - top, ink(1));
  box(rackX - 1 * u, top + 1.8 * u, rackW + 2 * u, floor + 4.6 * u - top, "#000");
  for (let i = 0; i < 7; i++) {
    const y = shelf(i) - 5.4 * u;
    const age = now - (i + 1) * EVERY;
    if (age < 0) {
      box(rackX + 1 * u, y + 2.4 * u, rackW - 2 * u, 0.9, ink(0.35));
      continue;
    }
    const fresh = age < 0.22 || (full && mod(now * 9 - i, 7) < 1.4); // once full, a light runs up the rack
    box(rackX + 0.6 * u, y, rackW - 1.2 * u, 5.4 * u, fresh ? hot(1) : ink(0.8));
    if (fresh) continue;
    for (let k = 0; k < 4; k++) box(rackX + (14 + k * 5.6) * u, y + 1.7 * u, 3.8 * u, 2 * u, "#000");
    for (let k = 0; k < 2; k++) {
      box(rackX + (2.6 + k * 4.6) * u, y + 1.2 * u, 3.4 * u, 3 * u, "#000");
      if (rnd(i * 7 + k + Math.floor(t * 6 + i)) > 0.35) box(rackX + (3.2 + k * 4.6) * u, y + 1.7 * u, 2.2 * u, 2 * u, hot(1));
    }
  }
  // every module that's in answers requests, out to the edge
  for (let i = 0; i < 7; i++) {
    if (now < (i + 1) * EVERY + 0.2) continue;
    const y = shelf(i) - 2.7 * u;
    const from = rackX + rackW + 4 * u;
    for (let x = from; x < w; x += 4 * u) box(x, y, 1, 1, ink(0.6));
    for (let k = 0; k < 2; k++) {
      const go = mod(t * (0.5 + rnd(i + 3) * 0.5) + rnd(i * 3 + k), 1);
      box(from + go * (w - from), y - 0.9 * u, 5 * u, 1.9 * u, full || k ? hot(1) : ink(1));
    }
  }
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

/** A VR headset seen from the front. */
function headset(c: Ctx, x: number, y: number, u: number, t: number) {
  const block = (px: number, py: number, bw: number, bh: number, r: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x + px * u, y + py * u, bw * u, bh * u, r * u);
    c.fill();
  };
  block(-34, -7, 68, 12, 3, "#000");
  block(-33, -6, 66, 10, 2, ink(0.55));
  block(-25, -14, 50, 27, 9, "#000");
  const shell = c.createLinearGradient(0, y - 13 * u, 0, y + 12 * u);
  shell.addColorStop(0, ink(1));
  shell.addColorStop(0.5, ink(0.92));
  shell.addColorStop(1, ink(0.45));
  block(-23.5, -12.5, 47, 24, 8, shell);
  block(-17, -5, 34, 8, 3, "#000");
  // a light runs along the visor
  block(-14.5, -2.6, 29, 3.2, 1, hot(1));
  block(-14.5 + mod(t * 16, 24), -2.6, 5, 3.2, 1, ink(1));
}

/** You at 70: only the parts you'd recognise. Brows, round glasses and a moustache, hanging in the air. */
function elder(c: Ctx, x: number, y: number, u: number, t: number, talk: number, moustache = hot(1)) {
  const blink = mod(t, 3.7) < 0.13;
  for (const d of [-1, 1]) {
    c.fillStyle = ink(1);
    c.beginPath();
    c.ellipse(x + d * 10.5 * u, y - (17 + talk * 1.5) * u, 8 * u, 2.6 * u, d * 0.16, 0, TAU);
    c.fill();
    c.strokeStyle = ink(1);
    c.lineWidth = Math.max(1.5, 2.4 * u);
    c.beginPath();
    c.arc(x + d * 10.5 * u, y - 4 * u, 8.2 * u, 0, TAU);
    c.stroke();
    c.fillStyle = ink(1);
    const look = Math.sin(t * 0.9) * 2;
    c.fillRect(x + (d * 10.5 - 1.8 + look) * u, y - (blink ? 4 : 6.4) * u, 3.6 * u, (blink ? 1 : 5) * u);
  }
  c.fillStyle = ink(1);
  c.fillRect(x - 2.8 * u, y - 5 * u, 5.6 * u, Math.max(1, 1.8 * u));
  const lip = y + (9 - talk * 1.6) * u;
  c.fillStyle = moustache;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x, lip);
    c.bezierCurveTo(x + d * 7 * u, lip - 4 * u, x + d * 15 * u, lip, x + d * 21 * u, lip - 3 * u);
    c.bezierCurveTo(x + d * 19 * u, lip + 8 * u, x + d * 8 * u, lip + 10 * u, x, lip + 4.5 * u);
    c.fill();
  }
  if (talk > 0.25) {
    c.fillStyle = ink(0.8);
    c.fillRect(x - 3.5 * u, lip + 9 * u, 7 * u, talk * 3.5 * u);
  }
}

/** Uncle: a headset, and who it shows you: yourself, 50 years on. */
const future: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 175);
  const you = w / 2 - Math.min(w * 0.28, 82 * u);
  const old = w / 2 + Math.min(w * 0.28, 82 * u);
  const turn = mod(t / 2.2, 2);
  const says = (who: number) => Math.floor(turn) === who;

  // the headset throws him onto the wall
  const [left, right, top] = [old - 31 * u, old + 31 * u, h - 58 * u];
  const beam = c.createLinearGradient(you, 0, left, 0);
  beam.addColorStop(0, ink(0.3));
  beam.addColorStop(1, ink(0.08));
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(you + 14 * u, h - 27 * u);
  c.lineTo(left, top + 3 * u);
  c.lineTo(left, h);
  c.fill();
  c.fillStyle = "#000";
  c.fillRect(left, top, right - left, h - top);
  const k = 7 * u;
  for (const [x, dx] of [[left, 1], [right, -1]])
    for (const [y, dy] of [[top + 1, 1], [h - 1, -1]]) line(c, hot(1), Math.max(1.5, 1.6 * u), [[x, y + dy * k], [x, y], [x + dx * k, y]]);

  const talk = Math.abs(Math.sin(t * 8));
  headset(c, you, h - 27 * u + Math.sin(t * 1.6) * 1.5 * u, u * 0.95, t);
  elder(c, old, h - 27 * u + Math.sin(t * 1.6 + 2) * 1.5 * u, u * 0.98, t, says(1) ? talk : 0);

  // what they say to each other
  const mine = says(0);
  const life = mod(turn, 1);
  const grow = clamp01(life / 0.12) * (1 - clamp01((life - 0.9) / 0.1));
  if (grow > 0) {
    const [bw, bh] = [25 * u * grow, 14 * u * grow];
    const x = mine ? you + 33 * u : left - 17 * u;
    const y = h - 46 * u;
    const fill = mine ? ink(1) : hot(1);
    c.fillStyle = "#000";
    c.fillRect(x - bw / 2 - 2, y - bh / 2 - 2, bw + 4, bh + 4);
    c.fillStyle = fill;
    c.fillRect(x - bw / 2, y - bh / 2, bw, bh);
    c.beginPath();
    const tail = mine ? -1 : 1;
    c.moveTo(x + tail * bw * 0.2, y + bh / 2 - 1);
    c.lineTo(x + tail * bw * 0.44, y + bh / 2 - 1);
    c.lineTo(x + tail * bw * 0.5, y + bh / 2 + 5 * u * grow);
    c.fill();
    if (grow === 1)
      for (let i = 0; i < 5; i++) {
        const tall = (2 + Math.abs(Math.sin(t * 7 + i * 1.4)) * 7) * u;
        c.fillStyle = "#000";
        c.fillRect(x + (i - 2) * 4 * u - u, y - tall / 2, 2 * u, tall);
      }
  }
};

const music: Draw = (c, w, h, t) => {
  // a hum on the left becomes notes on a piano roll
  const split = w * 0.3;
  const hum: [number, number][] = [];
  for (let x = 0; x <= split; x += 2) {
    const u = x / split;
    hum.push([x, h * 0.45 + Math.sin(u * 14 - t * 7) * Math.sin(u * 5 - t * 1.7) * h * 0.3 * Math.sin(u * Math.PI) ** 0.6]);
  }
  line(c, ink(1), 2.5, hum);
  const rows = 9;
  const top = h * 0.05;
  const lane = (h * 0.86) / rows;
  for (let r = 0; r <= rows; r++) line(c, ink(0.16), 1, [[split + 22, top + r * lane], [w, top + r * lane]]);
  // keys light up as notes arrive
  const x0 = split + 22;
  const beat = 26;
  const go = t * 30;
  const lit = new Set<number>();
  const first = Math.floor((go - (w - x0)) / beat) - 2;
  for (let i = first; i <= go / beat; i++) {
    const row = Math.floor((Math.sin(i * 0.9) * 0.35 + Math.sin(i * 0.37 + 1) * 0.35 + 0.5 + rnd(i) * 0.12) * rows);
    const len = beat * (rnd(i + 3) > 0.7 ? 1.7 : 0.85);
    for (const [step, v] of [[0, hot(1)], [2, ink(0.75)], [4, ink(0.4)]] as const) {
      if (step && rnd(i * 7) < 0.45) continue;
      const r = Math.min(rows - 1, Math.max(0, row - step));
      const x = x0 + go - i * beat - len;
      const from = Math.max(x0, x);
      if (x + len <= x0 || from > w) continue;
      if (x < x0) lit.add(r);
      c.fillStyle = v;
      c.fillRect(from, top + r * lane + 1.5, x + len - from - 2, lane - 3);
    }
  }
  for (let r = 0; r < rows; r++) {
    c.fillStyle = lit.has(r) ? hot(1) : ink(r % 3 === 1 ? 0.25 : 0.95);
    c.fillRect(split + 4, top + r * lane + 1, r % 3 === 1 ? 11 : 16, lane - 2);
  }
};

const trophy: Draw = (c, w, h, t) => {
  const x = w / 2;
  const u = Math.min(h, w * 0.42);
  const top = h - u * 0.9;
  // rays, then confetti, then the cup
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + t * 0.15;
    c.fillStyle = ink(0.17);
    c.beginPath();
    c.moveTo(x, top + u * 0.3);
    c.lineTo(x + Math.cos(a) * w, top + u * 0.3 + Math.sin(a) * w);
    c.lineTo(x + Math.cos(a + 0.2) * w, top + u * 0.3 + Math.sin(a + 0.2) * w);
    c.fill();
  }
  for (let i = 0; i < 44; i++) {
    c.fillStyle = i % 3 ? ink(1) : hot(1);
    const y = mod(rnd(i) * h + t * (14 + rnd(i + 5) * 22), h + 8) - 4;
    c.fillRect(rnd(i + 20) * w + Math.sin(t * 2 + i) * 5, y, 2 + Math.abs(Math.sin(t * 5 + i)) * 3, 2.5);
  }
  const body = c.createLinearGradient(x - u * 0.27, 0, x + u * 0.27, 0);
  body.addColorStop(0, hot(0.95));
  body.addColorStop(0.35, hot(1));
  body.addColorStop(1, hot(0.38));
  c.strokeStyle = hot(0.9);
  c.lineWidth = u * 0.055;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + s * u * 0.27, top + u * 0.2, u * 0.13, u * 0.14, 0, 0, TAU);
    c.stroke();
  }
  c.fillStyle = "#000";
  c.fillRect(x - u * 0.27, top - 1, u * 0.54, u * 0.3);
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(x - u * 0.28, top);
  c.lineTo(x + u * 0.28, top);
  c.bezierCurveTo(x + u * 0.28, top + u * 0.36, x + u * 0.1, top + u * 0.46, x + u * 0.05, top + u * 0.52);
  c.lineTo(x + u * 0.05, top + u * 0.66);
  c.lineTo(x + u * 0.17, top + u * 0.73);
  c.lineTo(x - u * 0.17, top + u * 0.73);
  c.lineTo(x - u * 0.05, top + u * 0.66);
  c.lineTo(x - u * 0.05, top + u * 0.52);
  c.bezierCurveTo(x - u * 0.1, top + u * 0.46, x - u * 0.28, top + u * 0.36, x - u * 0.28, top);
  c.fill();
  c.fillStyle = ink(1);
  c.fillRect(x - u * 0.22, top + u * 0.75, u * 0.44, u * 0.15);
  // a star, and a glint that slides across
  c.fillStyle = "#000";
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2;
    const r = u * (i % 2 ? 0.045 : 0.105);
    c.lineTo(x + Math.cos(a) * r, top + u * 0.2 + Math.sin(a) * r);
  }
  c.fill();
};

/** Chess: a pawn walks the board, one square at a time, and gets its crown. */
const chess: Draw = (c, w, h, t) => {
  const s = Math.min(w / 8.6, h * 0.62); // one square
  const left = (w - s * 8) / 2;
  const back = h - s * 0.62;
  const front = h - 3;
  // two rows of the board, seen from a little above
  const at = (col: number, y: number) => w / 2 + (left + col * s - w / 2) * (0.93 + 0.07 * ((y - back) / (front - back)));
  const middle = (back + front) / 2;
  for (const [row, y0, y1] of [[0, back, middle - 1], [1, middle, front]])
    for (let col = 0; col < 8; col++) {
      c.fillStyle = (col + row) % 2 ? ink(0.85) : ink(0.17);
      c.beginPath();
      c.moveTo(at(col, y0), y0);
      c.lineTo(at(col + 1, y0), y0);
      c.lineTo(at(col + 1, y1), y1);
      c.lineTo(at(col, y1), y1);
      c.fill();
    }
  line(c, ink(1), 1.5, [[at(0, front), front + 1], [at(8, front), front + 1]]);

  const STEP = 0.62;
  const now = mod(t, STEP * 7 + 3.4);
  const step = Math.min(7, Math.floor(now / STEP));
  const k = step < 7 ? clamp01((now - step * STEP) / (STEP * 0.62)) : 0;
  const ease = k * k * (3 - 2 * k);
  const x = left + (step + 0.5 + ease) * s;
  const foot = middle + s * 0.13 - Math.sin(k * Math.PI) * s * 0.3;
  const crowned = step === 7 ? clamp01((now - STEP * 7 - 0.3) / 0.45) : 0;
  const v = Math.min(s, h * 0.42); // the piece is a little narrower than its square

  // its shadow stays on the board
  c.fillStyle = "#000";
  c.beginPath();
  c.ellipse(x, middle + s * 0.13, v * 0.34, v * 0.1, 0, 0, TAU);
  c.fill();

  const shape = (fill: string, grow: number, half: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    half.forEach(([px, py], i) => (i ? c.lineTo(x + (px * v + grow), foot - py * v) : c.moveTo(x + (px * v + grow), foot - py * v)));
    [...half].reverse().forEach(([px, py]) => c.lineTo(x - (px * v + grow), foot - py * v));
    c.fill();
  };
  const both = (half: [number, number][], fill: string) => {
    shape("#000", 2, half);
    shape(fill, 0, half);
  };
  const ball = (px: number, py: number, r: number, fill: string) => {
    dot(c, x + px * v, foot - py * v, r * v + 1.5, "#000");
    dot(c, x + px * v, foot - py * v, r * v, fill);
  };
  if (crowned < 0.5) {
    both([[0.3, 0], [0.3, 0.09], [0.23, 0.14], [0.12, 0.3], [0.09, 0.5], [0.19, 0.55], [0.19, 0.61], [0.08, 0.64]], ink(1));
    ball(0, 0.77, 0.16, ink(1));
  } else {
    const up = clamp01((crowned - 0.5) * 2) * 0.35 + 0.65;
    const q = (half: [number, number][]) => half.map(([px, py]): [number, number] => [px, py * up]);
    both(q([[0.34, 0], [0.34, 0.1], [0.27, 0.16], [0.15, 0.36], [0.1, 0.72], [0.12, 0.86], [0.23, 0.9], [0.23, 0.97], [0.14, 1]]), ink(1));
    // the crown opens upwards: five points, a pearl on each
    c.fillStyle = "#000";
    const points = [-0.31, -0.165, 0, 0.165, 0.31];
    const high = [1.3, 1.38, 1.42, 1.38, 1.3];
    for (const [grow, fill] of [[2, "#000"], [0, hot(1)]] as const) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(x - 0.15 * v - grow, foot - v * up + grow);
      points.forEach((px, i) => {
        c.lineTo(x + px * v + Math.sign(px) * grow, foot - high[i] * up * v - grow);
        if (i < 4) c.lineTo(x + ((px + points[i + 1]) / 2) * v, foot - 1.17 * up * v - grow);
      });
      c.lineTo(x + 0.15 * v + grow, foot - v * up + grow);
      c.fill();
    }
    points.forEach((px, i) => dot(c, x + px * v, foot - (high[i] + 0.03) * up * v, 0.05 * v, ink(1)));
    c.fillStyle = "#000";
    c.fillRect(x - 0.13 * v, foot - 0.2 * v, 0.26 * v, 1);
  }
  // the moment it happens
  const burst = step === 7 ? (now - STEP * 7 - 0.45) / 0.7 : -1;
  if (burst > 0 && burst < 1)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const r = v * (0.5 + burst * 0.75);
      c.fillStyle = i % 2 ? hot(1) : ink(1);
      c.fillRect(x + Math.cos(a) * r - 1, foot - v * 0.75 + Math.sin(a) * r - 1, 2.5, 2.5);
    }
};

/** Minecraft: bridging over the void, one block at a time, with a hotbar and hearts. */
const bridge: Draw = (c, w, h, t) => {
  const b = Math.max(10, Math.round(h * 0.2)); // one block
  const n = b < 16 ? 4 : 8; // the pixels of its texture
  const pos = t * 2.4;
  const placed = Math.floor(pos);
  const k = pos - placed;
  const deck = Math.round(h * 0.54);
  const edge = Math.round(w * 0.6);
  // a block with a texture: `paint` gives each of its pixels a fill
  const block = (x: number, y: number, seed: number, paint: (i: number, j: number, noise: number) => string) => {
    const [bx, by] = [Math.round(x), Math.round(y)];
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const [x0, y0] = [Math.round((i * b) / n), Math.round((j * b) / n)];
        c.fillStyle = paint(i, j, rnd(seed * 71 + j * n + i));
        c.fillRect(bx + x0, by + y0, Math.round(((i + 1) * b) / n) - x0, Math.round(((j + 1) * b) / n) - y0);
      }
  };
  const grass = (i: number, j: number, noise: number) => (j < n / 4 || (j < n / 2 && noise > 0.6) ? ink(noise > 0.5 ? 1 : 0.78) : ink(noise > 0.72 ? 0.5 : noise > 0.3 ? 0.3 : 0.14));
  const dirt = (_i: number, _j: number, noise: number) => ink(noise > 0.72 ? 0.5 : noise > 0.3 ? 0.3 : 0.14);
  const clay = (i: number, j: number, noise: number) => (i === n - 1 || j === n - 1 ? "#000" : hot(noise > 0.7 ? 0.62 : noise > 0.2 ? 0.95 : 0.8));

  // a square sun and flat, square clouds
  const sun = Math.round(b * 1.1);
  c.fillStyle = hot(0.45);
  c.fillRect(Math.round(w * 0.86) - 2, 3, sun + 4, sun + 4);
  c.fillStyle = hot(1);
  c.fillRect(Math.round(w * 0.86), 5, sun, sun);
  for (let i = 0; i < 4; i++) {
    const x = Math.round((mod(i * 140 + rnd(i) * 60 - t * 4, w + 120) - 90) / 4) * 4;
    const y = Math.round(h * (0.06 + rnd(i + 9) * 0.16));
    c.fillStyle = ink(0.26);
    c.fillRect(x, y, b * 3.5, Math.round(b * 0.4));
    c.fillRect(x + b, y - Math.round(b * 0.3), b * 1.6, Math.round(b * 0.3));
  }
  // floating islands of grass, one with a tree
  for (let i = 0; i < 3; i++) {
    const span = w + b * 9;
    const x = mod(i * (span / 3) - t * b * 0.9, span) - b * 6;
    const y = deck + b * (0.75 + rnd(i + 4) * 0.35);
    for (let q = 0; q < 4; q++) {
      block(x + q * b, y, i * 9 + q, grass);
      if (q === 1 || q === 2) block(x + q * b, y + b, i * 9 + q + 40, dirt);
    }
  }
  // the bridge comes from the start of the world
  for (let i = placed; i > placed - w / b - 2; i--) {
    const x = edge + (i - pos) * b;
    const drop = i === placed ? (1 - Math.min(1, k * 6)) * b * 0.35 : 0;
    block(x, deck + drop, mod(i, 50), clay);
  }
  // bits fly off each new block
  if (k < 0.45)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = hot(1);
      c.fillRect(Math.round(edge + b * (0.5 - k + (rnd(placed + i) - 0.5) * (1 + k * 3))), Math.round(deck + b * (rnd(placed + i + 9) * 0.6 - k * 1.3 + k * k * 5)), 2, 2);
    }

  // the player: a box for a head, a box for a body, straight arms and legs. Two blocks tall, walking backwards.
  const p = (b * 2) / 32;
  const sneak = k < 0.4 ? 2 * p : 0;
  const px = edge + b * 0.42;
  const part = (x: number, y: number, bw: number, bh: number, fill: string) => {
    const [x0, y0] = [Math.round(px + x * p), Math.round(deck - y * p + (y > 12 ? sneak : 0))];
    c.fillStyle = fill;
    c.fillRect(x0, y0, Math.max(1, Math.round(px + (x + bw) * p) - x0), Math.max(1, Math.round(deck - (y - bh) * p + (y > 12 ? sneak : 0)) - y0));
  };
  const swing = (x: number, y: number, long: number, wide: number, a: number, fill: string, tip?: string) => {
    c.save();
    c.translate(px + x * p, deck - y * p + (y > 12 ? sneak : 0));
    c.rotate(a);
    c.fillStyle = "#000";
    c.fillRect((-wide / 2) * p - 1, 0, wide * p + 2, long * p);
    c.fillStyle = fill;
    c.fillRect((-wide / 2) * p, 0, wide * p, long * p);
    if (tip) {
      c.fillStyle = tip;
      c.fillRect((-wide / 2) * p, long * 0.6 * p, wide * p, long * 0.4 * p);
    }
    c.restore();
  };
  const step = Math.sin(pos * Math.PI) * 0.5;
  swing(0, 12, 12, 4.4, step, tone(0.35), tone(0.7));
  swing(0, 12, 12, 4.4, -step, tone(0.5), tone(0.8));
  part(-3.4, 24.6, 6.8, 13, "#000");
  part(-2.6, 24, 5.2, 12, ink(1));
  // the hand goes down as the block goes in, holding the next one
  const reach = k < 0.35 ? 0.35 + Math.sin((k / 0.35) * Math.PI) * 0.5 : 0.95;
  swing(0, 23, 12, 4.2, reach, ink(0.75), tone(0.95));
  c.save();
  c.translate(px, deck - 23 * p + sneak);
  c.rotate(reach);
  c.fillStyle = hot(1);
  c.fillRect(-3 * p, 10.5 * p, 6 * p, 6 * p);
  c.restore();
  part(-5, 33, 10, 9.6, "#000");
  part(-4.2, 32.2, 8.4, 8.4, tone(0.92));
  part(-4.2, 32.2, 8.4, 2.4, tone(0.24));
  part(1.6, 30, 2.6, 2.8, tone(0.24));
  part(-3.4, 28.6, 2.6, 1.5, tone(0));
  part(-4.2, 25.8, 3.6, 1.2, tone(0.4));

  // the hotbar and the hearts, always in front
  const slot = Math.max(9, Math.round(h * 0.13));
  const bar = Math.round((w - slot * 9) / 2);
  const y = h - slot - 1;
  c.fillStyle = "#000";
  c.fillRect(bar - 2, y - 2, slot * 9 + 4, slot + 3);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = ink(0.55);
    c.fillRect(bar + i * slot, y, slot, slot);
    c.fillStyle = "#000";
    c.fillRect(bar + i * slot + 1, y + 1, slot - 2, slot - 2);
    const [x0, s] = [bar + i * slot + 3, slot - 6];
    if (i === 1 || i === 2) {
      c.fillStyle = hot(i === 1 ? 1 : 0.6);
      c.fillRect(x0, y + 3, s, s);
    } else if (i === 0) line(c, ink(1), 1.6, [[x0, y + 3 + s], [x0 + s, y + 3]]); // a sword
    else if (i === 4) dot(c, x0 + s / 2, y + 3 + s / 2, s / 2, hot(1)); // golden apples
  }
  c.strokeStyle = ink(1);
  c.lineWidth = 2;
  c.strokeRect(bar + slot, y, slot, slot);
  if (h > 74)
    for (let i = 0; i < 10; i++) {
      const [x, top] = [bar + i * 7, y - 9];
      const beat = i === 9 && mod(t, 1.2) < 0.3 ? 1 : 0;
      c.fillStyle = "#000";
      c.fillRect(x - 1, top - 1 - beat, 7, 7);
      c.fillStyle = hot(1);
      c.fillRect(x, top - beat, 2, 3);
      c.fillRect(x + 3, top - beat, 2, 3);
      c.fillRect(x, top + 1 - beat, 5, 2);
      c.fillRect(x + 1, top + 3 - beat, 3, 1);
      c.fillRect(x + 2, top + 4 - beat, 1, 1);
    }
};

/** The gym: a set of five on the bench, seen from behind his head. The last one is a fight. */
const gym: Draw = (c, w, h, t) => {
  const u = h / 60;
  const mid = w / 2 / u;
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect((mid + x) * u, y * u, bw * u, bh * u);
  };
  const oval = (x: number, y: number, rx: number, ry: number, fill: string, from = 0, to = TAU) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse((mid + x) * u, y * u, rx * u, ry * u, 0, from, to);
    c.fill();
  };

  const REP = 1.5;
  const LAST = 3;
  const now = mod(t, REP * 4 + LAST + 1.6);
  const rep = Math.min(4, Math.floor(now / REP));
  const done = now > REP * 4 + LAST;
  const k = done ? 0 : rep < 4 ? (now - rep * REP) / REP : (now - REP * 4) / LAST;
  // down under control, up with effort; the last one sticks halfway
  const push = clamp01((k - 0.36) / 0.6);
  const stuck = push < 0.45 ? push * 1.1 : push < 0.75 ? 0.5 + (push - 0.45) * 0.15 : 0.545 + (push - 0.75) * 1.82;
  const raised = done ? 1 : k < 0.36 ? 1 - Math.sin((k / 0.36) * (Math.PI / 2)) : rep < 4 ? Math.sin(push * (Math.PI / 2)) : clamp01(stuck);
  const fight = !done && rep === 4 && push > 0.1 && push < 0.95;
  const strain = fight ? Math.sin(t * 42) * 0.5 : 0;
  const tilt = fight ? Math.sin(t * 5) * 1.3 : 0;
  const bar = 29 - raised * 19;

  box(-mid, 56, w / u, 1, ink(0.6));
  // the rack, one post on each side
  for (const d of [-1, 1]) {
    box(d * 27 - 1.4, 12, 2.8, 44, ink(0.38));
    box(d * 27 - 5, 54.4, 10, 1.8, ink(0.38));
    box(d * 27 - (d > 0 ? 1.4 : 3), 21, 4.4, 1.8, ink(0.7));
  }
  // the bench, end on
  box(-9, 41.4, 18, 5.4, "#000");
  box(-8, 42, 16, 4.4, ink(1));
  box(-1.8, 46.4, 3.6, 9, ink(0.6));
  box(-7, 54.4, 14, 1.8, ink(0.6));
  // chalk comes off the bar when it sticks
  if (fight)
    for (let i = 0; i < 8; i++) {
      const s = mod(t * 1.3 + i / 8, 1);
      const d = i % 2 ? 1 : -1;
      box(d * (14.5 + (rnd(i) - 0.5) * 10), bar + 2 + s * 16, 1.4, 1.4, ink(1 - s));
    }
  // dumbbells on their shelves
  if (mid > 100)
    for (const [row, y] of [28, 42].entries()) {
      box(-114, y + 5, 58, 1.8, ink(0.6));
      for (let i = 0; i < 3; i++) {
        const x = -106 + i * 19;
        const size = 6 + row * 1.5 + i;
        box(x - 1, y + 0.6, 11, 2, ink(0.8));
        for (const at of [x - 3, x + 8]) box(at, y + 1.6 - size / 2, 3.6, size, i === 1 && row === 1 ? hot(1) : ink(1));
      }
    }
  if (mid > 100) for (const x of [-112, -60]) box(x, 22, 2.4, 34, ink(0.38));
  // and kettlebells
  if (mid > 100)
    for (const [i, x] of [82, 95, 109].entries()) {
      const r = 4.5 + i;
      oval(x, 56 - r, r, r, ink(1));
      c.strokeStyle = ink(1);
      c.lineWidth = Math.max(1.5, 1.8 * u);
      c.beginPath();
      c.ellipse((mid + x) * u, (56 - r * 2) * u, r * 0.55 * u, r * 0.6 * u, 0, Math.PI, TAU);
      c.stroke();
    }
  // the bar bends under the plates
  const bend = 1 + (1 - raised) * 0.4 + (fight ? 0.7 : 0);
  c.strokeStyle = ink(1);
  c.lineWidth = Math.max(1.5, 1.8 * u);
  c.beginPath();
  c.moveTo((mid - 48 + strain) * u, (bar + bend * 1.6 - tilt * 3) * u);
  c.quadraticCurveTo((mid + strain) * u, (bar - bend) * u, (mid + 48 + strain) * u, (bar + bend * 1.6 + tilt * 3) * u);
  c.stroke();
  for (const d of [-1, 1]) {
    for (const [at, tall, fill] of [[33.5, 21, hot(1)], [38, 21, ink(1)], [42, 14, ink(0.6)]] as const) {
      const y = bar + bend * (at / 48) + d * tilt * (at / 16) - tall / 2;
      box(d * at - 2 + strain, y - 0.6, 4, tall + 1.2, "#000");
      box(d * at - 1.4 + strain, y, 2.8, tall, fill);
    }
  }

  // the count
  const count = done ? 5 : rep + (k > 0.9 ? 1 : 0);
  for (let i = 0; i < 5; i++) {
    const pop = done && Math.floor(t * 8) % 2 ? 1 : 0;
    box(58, 48 - i * 8 - pop, 11, 5, i < count ? hot(1) : ink(0.25));
  }
};

/** Polymolt: a yes or no question, and AI agents betting on it. Every bet moves the price. */
const agents: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 190);
  const BET = 1.05; // seconds each agent takes
  const BETS = 8;
  const LOOP = BET * BETS + 1.8;
  const round = Math.floor(t / LOOP);
  const now = mod(t, LOOP);
  const turn = Math.floor(now / BET);
  const k = turn < BETS ? now / BET - turn : 1;
  const bets = ["YNYYNNYY", "NNYNYYNY", "YYNYNYNN"][mod(round, 3)]; // rounds with some back and forth
  const yes = (j: number) => bets[j] === "Y";
  // the price after each bet
  const prices = [0.5];
  for (let j = 0; j < BETS; j++) prices.push(Math.min(0.91, Math.max(0.12, prices[j] + (yes(j) ? 1 : -1) * (0.07 + rnd(round + j * 7) * 0.12))));
  const counted = Math.min(BETS, turn + (k > 0.72 ? 1 : 0)); // a bet counts when its coin lands
  const since = turn < BETS ? clamp01((k - 0.72) / 0.2) : 1;
  const price = counted > 0 ? prices[counted - 1] + (prices[counted] - prices[counted - 1]) * (counted === turn + 1 ? since : 1) : 0.5;

  // the market
  const left = Math.round(w * 0.5);
  const right = Math.round(w - 3);
  const tall = Math.round(Math.min(h - 4, 92));
  const top = Math.round((h - tall) / 2);
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x, y, bw, bh);
  };
  box(left, top, right - left, tall, ink(1));
  box(left + 1.5, top + 1.5, right - left - 3, tall - 3, "#000");
  const pad = 6;
  const wide = right - left - pad * 2;
  const short = tall < 50; // a small window: everything closes up
  words(c, wide > 90 ? "WILL IT HAPPEN?" : "YES OR NO?", left + pad, top + (short ? 4 : 6), 1, ink(1));
  const big = tall > 80 ? 3 : 2;
  const y0 = top + (short ? 13 : 18);
  words(c, `${Math.round(price * 100)}%`, left + pad, y0, big, hot(1));
  // yes against no
  const barY = top + tall - (short ? 8 : 12);
  const split = Math.round(wide * price);
  box(left + pad, barY, split - 1, short ? 4 : 7, hot(1));
  box(left + pad + split + 1, barY, wide - split - 1, short ? 4 : 7, ink(0.5));
  // the chart
  const x0 = left + pad + 18 * big + 4;
  const x1 = right - pad;
  const y1 = barY - (short ? 3 : 5);
  const at = (j: number, p: number): [number, number] => [x0 + ((x1 - x0) * j) / BETS, y1 - (y1 - y0) * p];
  for (let x = x0; x < x1; x += 5) box(x, (y0 + y1) / 2, 2, 1, ink(0.7));
  const path: [number, number][] = prices.slice(0, Math.max(1, counted)).map((p, j) => at(j, p));
  const tip = at(Math.max(0, counted - 1) + (counted ? (counted === turn + 1 ? since : 1) : 0), price);
  path.push(tip);
  line(c, hot(1), 2, path);
  dot(c, ...tip, 2.4 + Math.sin(t * 7) * 0.7, hot(1));

  // the agents
  const floor = h / 2 + 28 * u;
  const gap = Math.min((left - 8) / 4, 27 * u);
  const first = (left - gap * 3) / 2;
  box(first - gap * 0.5, floor, gap * 4, 1.5, ink(0.7));
  for (let i = 0; i < 4; i++) {
    const mine = turn < BETS && turn % 4 === i;
    const x = first + gap * i;
    const hop = mine && k > 0.3 && k < 0.6 ? Math.sin(((k - 0.3) / 0.3) * Math.PI) * 3 : 0;
    const bob = Math.sin(t * 2.4 + i * 1.7) * 0.7;
    const part = (px: number, py: number, bw: number, bh: number, fill: string) => box(x + px * u, floor - (py + hop) * u, bw * u, bh * u, fill);
    // the last bet it made shows on its chest
    const last = turn - 1 - mod(turn - 1 - i, 4);
    const lamp = last >= 0 ? (yes(Math.min(last, BETS - 1)) ? hot(1) : "#000") : ink(0.75);
    part(-5, 2.4, 3, 2.4, ink(0.8));
    part(2, 2.4, 3, 2.4, ink(0.8));
    part(-7, 12, 14, 9.8, ink(0.62));
    part(-2, 9.4, 4, 4, lamp);
    part(-0.7, 29.6 + bob, 1.4, 4, ink(0.9));
    part(-1.7, 31.6 + bob, 3.4, 2.8, mine ? hot(1) : ink(0.9));
    part(-8.6, 26 + bob, 17.2, 13, ink(1));
    part(-6.8, 23.6 + bob, 13.6, 6, "#000");
    // it looks at the market, or down at what it's reading before it bets
    const look = mine && k < 0.3 ? -1 : 0;
    const blink = mod(t + i * 1.3, 3.1) < 0.12;
    for (const e of [-3.2, 3]) part(e - 1.1 + (look ? 0 : 0.9), 22.4 + bob + look * 1.2, 2.4, blink ? 0.9 : 3, mine ? hot(1) : ink(1));
    part(-3, 15.6 + bob, 6, 1.2, "#000");
    if (!mine) continue;
    const side = yes(turn);
    if (k < 0.3) {
      // the evidence
      part(-6, 11, 12, 9, "#000");
      part(-5, 10, 10, 7.4, ink(1));
      for (let row = 0; row < 2; row++) part(-3.6, 8.6 - row * 2.6, clamp01(k / 0.3 - row * 0.3) * 7, 1.2, "#000");
      continue;
    }
    // the paddle
    const text = side ? "YES" : "NO";
    const pw = letter(text).w + 6;
    const up = clamp01((k - 0.3) / 0.12) * (1 - clamp01((k - 0.92) / 0.08));
    const py = Math.max(1, floor - (31 + 14 * up) * u - 11);
    if (up > 0.4) {
      const px = Math.round(Math.max(1, Math.min(left - pw - 3, x - pw / 2)));
      box(x - 1, py + 10, 2, floor - 33 * u - py - 10, ink(0.9));
      box(px - 1.5, py - 1.5, pw + 3, 14, "#000");
      box(px, py, pw, 11, side ? hot(1) : ink(1));
      words(c, text, px + 3, py + 2, 1, "#000");
    }
    // the coin
    const f = clamp01((k - 0.44) / 0.28);
    if (f > 0 && f < 1) {
      const from: [number, number] = [x + 8 * u, floor - 14 * u];
      const to: [number, number] = [left + pad + split, barY + 3];
      const cx = from[0] + (to[0] - from[0]) * f;
      const cy = from[1] + (to[1] - from[1]) * f - Math.sin(f * Math.PI) * h * 0.24;
      c.fillStyle = "#000";
      c.beginPath();
      c.ellipse(cx, cy, 5 * u, 5 * u, 0, 0, TAU);
      c.fill();
      c.fillStyle = hot(1);
      c.beginPath();
      c.ellipse(cx, cy, Math.max(1, Math.abs(Math.cos(f * 12)) * 4 * u), 4 * u, 0, 0, TAU);
      c.fill();
    }
  }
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

const misser = { ball: null as Ball | null };
const airball: Draw = (c, w, h, t) => {
  misser.ball ??= new Ball();
  misser.ball.miss(c, w, h, t);
};

/** Work: a row of screens rolls by, each playing a small piece of one project. */
const reel: Draw = (c, w, h, t) => {
  const u = h / 60;
  const [sw, sh] = [54 * u, 38 * u];
  const gap = 12 * u;
  const top = 5 * u;
  const all = 6 * (sw + gap);
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x * u, y * u, bw * u, bh * u);
  };
  const dash = (stroke: string, width: number, points: [number, number][]) => line(c, stroke, width * u, points.map(([x, y]): [number, number] => [x * u, y * u]));
  // every screen is 50 wide and 34 tall inside
  const plays: (() => void)[] = [
    // Uncle: a headset, and a voice
    () => {
      dot(c, 17 * u, 15 * u, 8 * u, ink(0.75));
      box(9, 23, 16, 11, ink(0.45));
      box(15, 10, 13, 8, "#000");
      box(16, 11, 11, 6, hot(1));
      for (let i = 0; i < 5; i++) {
        const tall = 4 + Math.abs(Math.sin(t * 5 + i * 1.3)) * 14;
        box(32 + i * 3.4, 15 - tall / 2, 1.8, tall, ink(1));
      }
    },
    // Aortic Branch Detection: the scan line finds the branches
    () => {
      const scan = mod(t * 13, 44) - 4;
      const branches: [number, number, number][] = [[8, 10, 6], [15, 40, 9], [21, 11, 19], [26, 41, 25]];
      dash(ink(0.7), 6, [[25, 0], [26, 14], [25, 34]]);
      for (const [y, x, end] of branches) {
        dash(ink(0.7), 2.2, [[25, y], [x, end]]);
        if (scan > y) dot(c, x * u, end * u, 2.4 * u, hot(1));
      }
      box(0, scan, 50, 1, hot(1));
    },
    // Polymolt: a market that never closes
    () => {
      const go = t * 1.6;
      for (let i = 0; i < 9; i++) {
        const n = Math.floor(go) + i;
        const x = (i - mod(go, 1)) * 6.4 + 1;
        const y = 17 + Math.sin(n * 0.8) * 7 + rnd(n) * 5;
        const tall = 5 + rnd(n + 50) * 8;
        const up = rnd(n + 9) > 0.45;
        box(x + 1.6, y - tall / 2 - 3, 0.9, tall + 6, ink(0.6));
        box(x, y - tall / 2, 4, tall, up ? hot(1) : ink(0.9));
      }
    },
    // Sinatra: a hum becomes notes
    () => {
      const wave: [number, number][] = [];
      for (let x = 0; x <= 21; x++) wave.push([x + 1, 17 + Math.sin(x * 0.9 - t * 7) * 9 * Math.sin((x / 21) * Math.PI)]);
      dash(ink(1), 1.4, wave);
      box(24, 3, 0.9, 28, ink(0.6));
      for (let i = 0; i < 6; i++) {
        const x = mod(i * 5.2 + t * 7, 31) + 23;
        box(x, 5 + Math.floor(rnd(i + 3) * 6) * 4.4, 5, 2.8, i % 2 ? hot(1) : ink(0.95));
      }
    },
    // 4WARD: four ways to the same place
    () => {
      [3, 12, 22, 31].forEach((y, i) => {
        const way: [number, number][] = [[5, 17], [14, y], [36, y], [45, 17]];
        dash(ink(0.5), 0.9, way);
        const k = mod(t * (0.22 + i * 0.05) + i * 0.2, 1) * 3;
        const [a, b] = [way[Math.floor(k)], way[Math.floor(k) + 1]];
        dot(c, (a[0] + (b[0] - a[0]) * (k % 1)) * u, (a[1] + (b[1] - a[1]) * (k % 1)) * u, 2 * u, ink(1));
      });
      dot(c, 5 * u, 17 * u, 2.6 * u, ink(1));
      dot(c, 45 * u, 17 * u, 3.4 * u, hot(1));
    },
    // the paper: a drone looks for trouble
    () => {
      const x = 25 + Math.sin(t * 1.1) * 11;
      const y = 8 + Math.sin(t * 2.6);
      c.fillStyle = ink(0.28);
      c.beginPath();
      c.moveTo(x * u, y * u);
      c.lineTo((x - 11) * u, 31 * u);
      c.lineTo((x + 11) * u, 31 * u);
      c.fill();
      box(0, 31, 50, 1, ink(0.8));
      for (const at of [9, 22, 38]) {
        const seen = Math.abs(at - x) < 8;
        box(at - 1, 25, 2.4, 6, seen ? hot(1) : ink(0.7));
        dot(c, (at + 0.2) * u, 23.4 * u, 1.5 * u, seen ? hot(1) : ink(0.7));
      }
      box(x - 4, y - 1.5, 8, 3.4, ink(1));
      for (const d of [-1, 1]) {
        dash(ink(1), 1, [[x, y], [x + d * 8, y - 3]]);
        const spin = 2 + Math.abs(Math.sin(t * 24)) * 3;
        box(x + d * 8 - spin, y - 4.4, spin * 2, 1, ink(1));
      }
    },
  ];
  c.fillStyle = ink(0.6);
  c.fillRect(0, h - 5 * u, w, 1);
  const from = mod(t * 9 * u, all);
  for (let lap = 0; lap * all < w + all; lap++)
    plays.forEach((play, i) => {
      const x = Math.round(lap * all + i * (sw + gap) - from);
      if (x > w || x < -sw) return;
      c.fillStyle = ink(0.9);
      c.fillRect(x + sw / 2 - 3 * u, top + sh, 6 * u, 8 * u);
      c.fillRect(x + sw / 2 - 11 * u, h - 8 * u, 22 * u, 2.4 * u);
      c.fillRect(x, top, sw, sh);
      c.save();
      c.beginPath();
      c.rect(x + 2 * u, top + 2 * u, 50 * u, 34 * u);
      c.clip();
      c.fillStyle = "#000";
      c.fillRect(x, top, sw, sh);
      c.translate(x + 2 * u, top + 2 * u);
      play();
      c.restore();
    });
};

/** About: his room at night, with his things in it. Nobody's home, but the code is still typing and the ball still goes in. */
const room: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 215);
  const base = h - 4 * u;
  let mid = 0; // the middle of the thing being drawn
  const P = (x: number, y: number): [number, number] => [mid + x * u, base - y * u];
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    const [a, b] = P(x, y);
    c.fillRect(a, b, bw * u, bh * u);
  };
  const shape = (fill: string, points: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(...P(x, y)));
    c.fill();
  };
  const cord = (fill: string, width: number, ...points: [number, number][]) => line(c, fill, Math.max(1, width * u), points.map(([x, y]) => P(x, y)));
  const disc = (x: number, y: number, r: number, fill: string) => dot(c, ...P(x, y), r * u, fill);

  // the floor, with a skirting board
  c.fillStyle = ink(0.8);
  c.fillRect(0, base, w, Math.max(1, 1.2 * u));
  c.fillStyle = ink(0.22);
  c.fillRect(0, base - 3 * u, w, 2 * u);

  // the window: Toronto after dark
  mid = w * 0.56;
  const [wx, wy, ww, wh] = [-24, 51, 48, 34];
  box(wx - 2, wy + 2, ww + 4, wh + 4, ink(1));
  box(wx, wy, ww, wh, "#000");
  c.save();
  c.beginPath();
  c.rect(...P(wx, wy), ww * u, wh * u);
  c.clip();
  for (let i = 0; i < 16; i++) if (Math.sin(t * (1 + rnd(i)) + i * 5) > -0.6) box(wx + rnd(i + 2) * ww, wy - rnd(i + 30) * 17, 0.9, 0.9, ink(1));
  disc(15, 43, 4, ink(0.95));
  disc(17, 44.2, 3.6, "#000");
  for (let i = 0; i < 9; i++) {
    const x = wx + i * 5.6 - 1;
    const tall = 6 + rnd(i + 12) * 10;
    box(x, 17 + tall, 5, tall, ink(0.34));
    for (let a = 0; a < 2; a++) for (let b = 0; b < tall / 3 - 1; b++) if (rnd(i * 31 + a * 7 + b + Math.floor(t * 0.3 + rnd(i + b)) * 3) > 0.45) box(x + 0.9 + a * 2, 16 + tall - b * 3, 1.1, 1.3, hot(1));
  }
  // the tower
  shape(ink(1), [[-9.4, 17], [-8.3, 38], [-7.7, 38], [-6.6, 17]]);
  box(-10.8, 39.4, 5.6, 2.4, ink(1));
  box(-9.6, 41, 3.2, 1.4, ink(1));
  box(-8.4, 48.6, 0.9, 8, ink(1));
  if (mod(t, 1.6) < 0.8) disc(-8, 48.8, 1, hot(1));
  // a plane crosses now and then
  const plane = mod(t * 6, 90) - 30;
  if (mod(t, 0.7) < 0.45) box(plane, 46 - plane * 0.04, 1.2, 1.2, hot(1));
  c.restore();
  box(-0.8, wy, 1.6, wh, ink(1));
  box(wx - 4, wy - wh - 2 + 0.6, ww + 8, 2, ink(1));

  // the dumbbells under it
  for (const [x, r] of [[-13, 4.6], [11, 3.6]]) {
    box(x - r * 1.4, r + 0.8, r * 2.8, 1.6, ink(0.9));
    for (const d of [-1, 1]) {
      box(x + d * r * 1.5 - 1.5, r * 2, 3, r * 2, ink(1));
      box(x + d * r * 2.15 - 0.9, r * 1.6, 1.8, r * 1.2, ink(0.6));
    }
  }

  // the trophies: one for every first, second and third
  mid = w * 0.295;
  box(-24, 31, 48, 1.8, ink(1));
  for (const d of [-1, 1]) shape(ink(0.6), [[d * 18, 29.4], [d * 18, 25], [d * 13.5, 29.4]]);
  (["bronze", "gold", "gold", "gold", "silver"] as const).forEach((metal, i) => {
    const [x, y] = P((i - 2) * 9.6, 31);
    cup(c, x, y, (i === 2 ? 13 : 10) * u, metal, t + i * 0.6);
  });
  // a small chess table below, mid-game
  box(-12, 15, 24, 2, ink(1));
  for (let i = 0; i < 6; i++) box(-12 + i * 4, 15, 4, 1.4, i % 2 ? "#000" : ink(1));
  cord(ink(0.7), 1.6, [-9, 13], [-7, 0]);
  cord(ink(0.7), 1.6, [9, 13], [7, 0]);
  for (const [x, tall, fill] of [[-7, 5, ink(1)], [-1, 8, hot(1)], [6, 5, ink(1)]] as const) {
    shape(fill, [[x - 2, 15], [x - 0.7, 15 + tall * 0.6], [x + 0.7, 15 + tall * 0.6], [x + 2, 15]]);
    disc(x, 15 + tall * 0.78, tall > 6 ? 1.5 : 1.7, fill);
    if (tall > 6) for (const d of [-1.5, 0, 1.5]) box(x + d - 0.5, 15 + tall + 1.4, 1, 2, fill);
  }

  // the desk
  mid = w * 0.835;
  shape(ink(0.13), [[16.5, 40], [23, 38], [28, 23], [8, 23]]); // lamplight
  box(-25, 21, 50, 2, ink(1));
  box(-23, 19, 2, 19, ink(0.6));
  box(21, 19, 2, 19, ink(0.6));
  box(7, 19, 14, 10, ink(0.32));
  box(12, 16.6, 4, 1, ink(1));
  box(12, 11.8, 4, 1, ink(1));
  // the monitor, with code that writes itself and then runs
  box(-3, 25, 4, 4, ink(0.7));
  box(-7, 22, 12, 1.4, ink(1));
  box(-18, 48, 34, 24, ink(1));
  box(-16.6, 46.6, 31.2, 21.2, "#000");
  const typed = mod(t, 9);
  const long = [11, 17, 13, 20, 9, 15];
  let left = typed * 16;
  let caret: [number, number] = [-14.6, 44.8];
  long.forEach((size, i) => {
    const inset = [0, 2.5, 5, 5, 2.5, 0][i];
    const shown = Math.min(size, Math.max(0, left));
    left -= size;
    if (shown <= 0) return;
    const y = 44.8 - i * 2.9;
    const first = Math.min(shown, size * 0.35);
    box(-14.6 + inset, y, first, 1.5, hot(1));
    if (shown > first + 1) box(-14.6 + inset + first + 1, y, shown - first - 1, 1.5, ink(0.95));
    caret = [-14.6 + inset + shown + 1, y];
  });
  if (typed < 6.2) {
    if (mod(t, 0.6) < 0.38) box(caret[0], caret[1] + 0.3, 1.3, 2.1, ink(1));
  } else {
    // it passes
    const k = clamp01((typed - 6.2) / 0.9);
    box(-14.6, 27.4, 27 * k, 1.2, hot(1));
    if (k === 1) cord(hot(1), 1.6, [6.4, 41], [8.6, 38.6], [12.6, 44]);
  }
  // keyboard, mug, lamp
  box(-13, 22.4, 17, 1.4, ink(0.8));
  box(9, 25.4, 4.4, 4.4, hot(1));
  box(13.2, 24.6, 1.6, 2.4, hot(1));
  for (let i = 0; i < 2; i++) {
    const steam: [number, number][] = [];
    for (let k = 0; k < 4; k++) steam.push([10.2 + i * 2 + Math.sin(t * 2.4 + k * 1.3 + i) * 0.8, 26.4 + k * 1.5]);
    cord(ink(0.7), 0.8, ...steam);
  }
  box(18, 22.2, 7, 1.2, ink(1));
  cord(ink(1), 1.2, [22, 22], [25, 32], [21, 40]);
  shape(ink(1), [[17, 39.6], [20, 43], [23.4, 41.4], [23, 37.4]]);
  // the chair, pushed back
  box(-20, 24, 2.4, 13, ink(0.55));
  box(-20, 12.4, 14, 2.4, ink(0.55));
  box(-13.6, 10, 1.8, 6.4, ink(0.55));
  box(-19, 3.6, 13, 1.4, ink(0.55));
  for (const x of [-18, -7.4]) disc(x, 1.4, 1.4, ink(0.8));

  // the mini hoop, and a ball that never misses
  mid = w * 0.1;
  const rim = { x: -4, y: 38 };
  box(-13, 54, 3, 19, ink(1));
  box(-10, 38.6, 2, 1.6, hot(1));
  const k = mod(t, 3.6) / 3.6;
  // floor to rim, through the net, two bounces, and up again
  const hops: [number, number, number, number, number][] = [
    // from, to (in time), start x, end x, height
    [0.34, 0.6, -4, 4, 12],
    [0.6, 0.78, 4, 9, 6],
    [0.78, 0.9, 9, 12, 2.4],
  ];
  let [bx, by] = [12, 4];
  if (k < 0.24) {
    const f = k / 0.24;
    bx = 12 + (rim.x - 12) * f;
    by = 4 + (rim.y - 4) * f + 4 * 13 * f * (1 - f);
  } else if (k < 0.34) {
    const f = (k - 0.24) / 0.1;
    bx = rim.x;
    by = rim.y - (rim.y - 4) * f * f;
  } else
    for (const [a, b, x0, x1, tall] of hops)
      if (k >= a && k < b) {
        const f = (k - a) / (b - a);
        bx = x0 + (x1 - x0) * f;
        by = 4 + 4 * tall * f * (1 - f);
      }
  if (k > 0.94) by = 4 - Math.sin(((k - 0.94) / 0.06) * Math.PI) * 0.8;
  disc(bx, by, 4.6, "#000");
  disc(bx, by, 4, hot(1));
  cord("#000", 0.8, [bx - 3.6, by], [bx + 3.6, by]);
  cord("#000", 0.8, [bx, by - 3.8], [bx, by + 3.8]);
  const pull = k > 0.24 && k < 0.42 ? Math.sin(((k - 0.24) / 0.18) * Math.PI) * 3 : 0;
  for (let i = 0; i < 4; i++) {
    const x = rim.x - 5.4 + i * 3.6;
    cord(ink(0.95), 0.8, [x, rim.y], [rim.x + (x - rim.x) * 0.55 + 0.8, rim.y - 8 - pull]);
    cord(ink(0.95), 0.8, [x, rim.y], [rim.x + (x - rim.x) * 0.55 - 0.8, rim.y - 8 - pull]);
  }
  box(rim.x - 6, rim.y + 0.8, 12, 1.6, hot(1));
};

/** Contact: a message leaves the phone as a paper plane, does a loop, and lands in the mailbox. An answer comes back. */
const mail: Draw = (c, w, h, t) => {
  const u = h / 60;
  const floor = 56;
  const W = w / u;
  const px = Math.max(17, W * 0.12);
  const mx = W - Math.max(24, W * 0.14);
  const now = mod(t, 6.5);
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x * u, y * u, bw * u, bh * u);
  };
  const shape = (fill: string, points: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x * u, y * u) : c.moveTo(x * u, y * u)));
    c.fill();
  };
  c.fillStyle = ink(0.6);
  c.fillRect(0, floor * u, w, 1);

  // the phone, with a message being typed, sent and answered
  box(px - 11, 9, 22, 45, ink(1));
  box(px - 9.4, 12, 18.8, 37, "#000");
  box(px - 2.4, 50.4, 4.8, 1.8, "#000");
  box(px - 7.6, 14.5, 11, 5, ink(0.45));
  box(px - 7.6, 21, 8, 5, ink(0.45));
  if (now < 1) {
    box(px - 4, 28, 12, 6.4, hot(1));
    for (let i = 0; i < 3; i++) box(px - 2 + i * 3.2, 30.4 - (Math.floor(now * 9) % 3 === i ? 1 : 0), 1.7, 1.7, "#000");
  } else {
    box(px - 4, 28, 12, 6.4, hot(1));
    box(px - 2.4, 30.4, 8.6, 1.5, "#000");
  }
  if (now > 4.9) {
    box(px - 7.6, 37, 13, 8, ink(1));
    for (const d of [0, 5]) box(px - 4.4 + d, 38.8, 1.6, 1.6, "#000"); // it smiles
    for (const [x, y] of [[-5.4, 41.2], [-3.8, 42.6], [-2.2, 42.6], [-0.6, 42.6], [1, 42.6], [2.4, 41.2]]) box(px + x, y, 1.7, 1.4, "#000");
  }

  // the mailbox
  const landed = now > 4;
  box(mx - 2, 38, 4, 18, ink(0.7));
  shape(ink(0.95), [[mx - 14, 39], [mx - 14, 25], [mx - 11, 20.5], [mx - 6, 19], [mx + 13, 19], [mx + 17, 22], [mx + 18, 27], [mx + 18, 39]]);
  shape("#000", [[mx - 12.4, 37.4], [mx - 12.4, 25.6], [mx - 10, 22], [mx - 6, 20.6], [mx - 1.4, 22], [mx + 0.6, 25.6], [mx + 0.6, 37.4]]);
  const raise = clamp01((now - 4) / 0.25);
  if (raise > 0.5) {
    box(mx + 8, 9, 1.8, 20, hot(1));
    box(mx + 8, 9, 8, 6, hot(1));
  } else {
    box(mx + 6, 27, 12, 1.8, hot(1));
    box(mx + 6, 27, 5, 6, hot(1));
  }
  if (landed) {
    // the letter shows in the opening
    box(mx - 10.6, 28, 9.4, 7, ink(1));
    line(c, "#000", u, [[(mx - 10.6) * u, 28 * u], [(mx - 5.9) * u, 32 * u], [(mx - 1.2) * u, 28 * u]]);
    const burst = (now - 4) / 0.6;
    if (burst < 1)
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.95 + i * 0.18);
        const r = 14 + burst * 12;
        box(mx - 6 + Math.cos(a) * r, 26 + Math.sin(a) * r, 2, 2, hot(1));
      }
  }

  // the flight
  const R = 11;
  const from: [number, number] = [px + 12, 31];
  const to: [number, number] = [mx - 8, 30];
  const spot = (k: number): [number, number] => {
    const s = clamp01((k - 0.3) / 0.42);
    const a = s * TAU;
    const dip = Math.sin(k * Math.PI) * 9;
    return [from[0] + (to[0] - from[0]) * k + Math.sin(a) * R, from[1] + (to[1] - from[1]) * k + dip - (1 - Math.cos(a)) * R * 1.35];
  };
  const k = clamp01((now - 1) / 3);
  if (now < 1 || now > 5.2) return;
  const trail = 70;
  for (let i = 1; i < trail * k; i++) {
    if (landed && i / trail < (now - 4) / 1.2) continue; // it fades from the start once the letter is in
    const [x, y] = spot(i / trail);
    if (i % 2) box(x - 0.6, y - 0.6, 1.2, 1.2, ink(0.9));
  }
  if (landed) return;
  const [x, y] = spot(k);
  const [bx, by] = spot(k - 0.01);
  c.save();
  c.translate(x * u, y * u);
  c.rotate(Math.atan2(y - by, x - bx));
  shape("#000", [[12, 0], [-9, -9], [-6, 0], [-9, 8]]);
  shape(hot(1), [[10, 0], [-7, -7], [-3, -0.6]]);
  shape(ink(1), [[10, 0], [-3, 0.4], [-7, 6]]);
  c.restore();
};

/** University of Waterloo, where JAMHacks happens: Dana Porter Library, the Quantum-Nano Centre, the Math building, and geese. */
const waterloo: Draw = (c, w, h, t) => {
  const u = Math.min(h / 76, w / 200);
  const floor = h - 7 * u;
  const X = (x: number) => w / 2 + x * u;
  const Y = (y: number) => floor - y * u;
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(X(x), Y(y + bh), bw * u, bh * u);
  };
  const lamp = (n: number) => rnd(n + Math.floor(t * 0.35 + rnd(n) * 9) * 17) > 0.42;

  // geese go over in a V, behind the buildings
  const lead = mod(t * 17 + 60, w / u + 90) - w / u / 2 - 20;
  for (let i = -3; i <= 3; i++) {
    const x = lead - Math.abs(i) * 7;
    const y = 58 + i * 2.2 + Math.sin(t * 1.4) * 1.5;
    const flap = Math.sin(t * 9 + i) * 2.4;
    const bird: [number, number][] = [[X(x - 3), Y(y + flap)], [X(x), Y(y)], [X(x + 3), Y(y + flap)]];
    line(c, "#000", 3.4 * u, bird);
    line(c, ink(1), Math.max(1, 1.2 * u), bird);
  }

  // the Math building: long, heavy, all concrete bands
  box(-96, 0, 58, 26, ink(0.42));
  box(-88, 26, 34, 8, ink(0.42));
  for (let row = 0; row < 4; row++) {
    box(-96, 4 + row * 6, 58, 3, "#000");
    for (let i = 0; i < 11; i++) if (lamp(row * 20 + i)) box(-94.5 + i * 5.2, 4.6 + row * 6, 3.6, 1.8, ink(0.95));
  }
  box(-96, 26, 58, 1.4, ink(1));
  box(-88, 34, 34, 1.4, ink(1));

  // Dana Porter: a cube on a smaller foot, with tall thin windows
  box(-24, 0, 48, 5, ink(0.9));
  box(-17, 5, 34, 7, "#000");
  for (let i = 0; i < 9; i++) box(-17 + i * 4.1, 5, 1.4, 7, ink(0.8));
  box(-24, 12, 48, 48, ink(0.95));
  for (let row = 0; row < 7; row++)
    for (let i = 0; i < 11; i++) {
      const [x, y] = [-22 + i * 4.1, 14 + row * 6.4];
      box(x, y, 2.2, 4.8, "#000");
      if (lamp(200 + row * 20 + i)) box(x + 0.3, y + 0.4, 1.6, 4, hot(0.95));
    }
  box(-9, 60, 18, 4, ink(0.7));

  // the Quantum-Nano Centre: glass behind a honeycomb
  box(38, 0, 58, 32, ink(0.16));
  c.save();
  c.beginPath();
  c.rect(X(38), Y(32), 58 * u, 32 * u);
  c.clip();
  const r = 5;
  for (let row = 0; row < 6; row++)
    for (let i = -1; i < 8; i++) {
      const [x, y] = [40 + (i + (row % 2) / 2) * r * 1.732, 2 + row * r * 1.5];
      const cell = Array.from({ length: 7 }, (_, k): [number, number] => {
        const a = (k * TAU) / 6 + Math.PI / 6;
        return [X(x + Math.cos(a) * r), Y(y + Math.sin(a) * r)];
      });
      // a light wanders through the cells
      const near = 1 - Math.hypot(x - 67 - Math.sin(t * 0.9) * 26, y - 16 - Math.cos(t * 1.3) * 11) / 11;
      if (near > 0) {
        c.fillStyle = hot(0.3 + near * 0.7);
        c.beginPath();
        cell.forEach(([a, b], k) => (k ? c.lineTo(a, b) : c.moveTo(a, b)));
        c.fill();
      }
      line(c, ink(0.95), Math.max(1, 0.8 * u), cell);
    }
  c.restore();
  box(38, 32, 58, 1.6, ink(1));

  c.fillStyle = ink(0.75);
  c.fillRect(0, floor, w, 1);

  // and one crosses the lawn with its goslings, because it owns the place
  const walk = mod(t * 6, w / u + 60) - w / u / 2 - 15;
  const goose = (x: number, s: number) => {
    const bob = Math.abs(Math.sin(t * 6 + x * 0.1)) * 0.7 * s;
    const oval = (gx: number, gy: number, rx: number, ry: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.ellipse(X(x + gx * s), Y(gy * s + bob), rx * s * u, ry * s * u, 0, 0, TAU);
      c.fill();
    };
    const neck: [number, number][] = [[X(x + 4 * s), Y(6 * s + bob)], [X(x + 6 * s), Y(13 * s + bob)]];
    oval(0, 5.6, 7.4, 4.6, "#000");
    line(c, "#000", 4.4 * s * u, neck);
    oval(6.8, 13.6, 3.6, 3, "#000");
    for (const d of [-1, 1]) line(c, hot(1), Math.max(1, s * u), [[X(x), Y(3 * s)], [X(x + Math.sin(t * 6 + x * 0.1) * 2 * d * s), Y(0)]]);
    oval(0, 5.6, 6.2, 3.5, ink(0.9));
    line(c, ink(0.9), 2.4 * s * u, neck);
    oval(6.8, 13.6, 2.5, 1.9, ink(1));
    line(c, hot(1), 1.5 * s * u, [[X(x + 8.6 * s), Y(13.3 * s + bob)], [X(x + 11.6 * s), Y(12.9 * s + bob)]]);
  };
  goose(walk, 1);
  for (const i of [1, 2, 3]) goose(walk - 6 - i * 8, 0.42);
};

type Metal = "gold" | "silver" | "bronze";
/** A trophy with its foot at x, y. */
function cup(c: Ctx, x: number, y: number, tall: number, metal: Metal, t: number) {
  const s = tall / 30;
  const [full, dim] = metal === "gold" ? [hot(1), hot(0.72)] : metal === "silver" ? [ink(1), ink(0.6)] : [hot(0.66), hot(0.42)];
  c.strokeStyle = full;
  c.lineWidth = Math.max(1.5, 2 * s);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + d * 9.5 * s, y - 22 * s, 4.4 * s, 5 * s, 0, 0, TAU);
    c.stroke();
  }
  const half: [number, number][] = [[10, 30], [9.4, 22], [6.4, 15.5], [2, 12.4], [2, 7.6], [6, 5.4], [6, 4]];
  const trace = (grow: number, fill: string, only?: -1 | 1) => {
    c.fillStyle = fill;
    c.beginPath();
    for (const [px, py] of half) c.lineTo(x + (only === 1 ? 2 * s : -px * s - grow), y - py * s);
    for (const [px, py] of [...half].reverse()) c.lineTo(x + px * s + grow, y - py * s);
    c.fill();
  };
  trace(1.5, "#000");
  trace(0, full);
  trace(0, dim, 1);
  c.fillStyle = ink(0.95);
  c.fillRect(x - 8 * s, y - 4 * s, 16 * s, 4 * s);
  // a glint
  const g = mod(t * 0.7 + x, 3);
  if (g < 0.4) {
    c.fillStyle = ink(1);
    const [gx, gy, r] = [x - 5 * s, y - 25 * s, Math.sin((g / 0.4) * Math.PI) * 4 * s];
    c.fillRect(gx - r, gy - 0.5, r * 2, 1.5);
    c.fillRect(gx - 0.5, gy - r, 1.5, r * 2);
  }
}
function words(c: Ctx, text: string, x: number, y: number, scale: number, fill: string, centred = false) {
  const word = letter(text, scale);
  const [left, top] = [Math.round(centred ? x - word.w / 2 : x), Math.round(y)];
  c.fillStyle = fill;
  for (const [i, j] of word.cells) c.fillRect(left + i, top + j, 1, 1);
}
/** What was won, on the right: the trophy, the prize in big letters, and the project under it. */
function prize(c: Ctx, w: number, h: number, t: number, metal: Metal, lines: string[], project: string) {
  const roomy = w > 260;
  const scale = roomy && h > 50 ? 2 : 1;
  const tall = Math.min(h * 0.62, 54);
  const x = w * (roomy ? 0.5 : 0.47);
  const step = 9 * scale;
  const top = (h - (lines.length * step + 12)) / 2;
  if (roomy) cup(c, x, h / 2 + tall / 2, tall, metal, t);
  const left = roomy ? x + tall * 0.58 : x;
  lines.forEach((text, i) => words(c, text, left, top + i * step, scale, metal === "silver" ? ink(1) : hot(1)));
  words(c, project, left, top + lines.length * step + 3, 1, ink(0.95));
}

/** Cursor, 1st: Stock Defender. Two AI lawyers argue over a stock, and the gavel comes down. */
const cursor: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 190);
  const x = w * 0.21;
  const base = h / 2 + 30 * u;
  const box = (px: number, py: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x + px * u, base - py * u, bw * u, bh * u);
  };
  const now = mod(t, 5);
  const verdict = now > 3.8;
  for (const [d, start] of [[-1, 0], [1, 1.9]] as const) {
    const talks = now > start && now < start + 1.9;
    const jaw = talks ? Math.abs(Math.sin(t * 11)) * 2.4 : 0;
    const bob = talks ? Math.abs(Math.sin(t * 5.5)) * 1.4 : 0;
    const fill = d < 0 ? hot(1) : ink(0.95);
    const X = d * 25;
    // a robot in a tie, at a lectern
    box(X - 0.7, 40 + bob, 1.4, 4, ink(0.8));
    box(X - 1.8, 43 + bob, 3.6, 3, fill);
    box(X - 9, 37 + bob, 18, 15, fill);
    box(X - 7, 34.4 + bob, 14, 5.4, "#000");
    for (const e of [-1, 1]) box(X + e * 3.6 - 1.4, 33.4 + bob, 2.8, 3.2, ink(1));
    box(X - 4, 26.4 + bob, 8, 1.4 + jaw, "#000");
    box(X - 11, 19, 22, 3, ink(1));
    box(X - 9, 16, 18, 16, ink(0.4));
    box(X - 1.4, 14, 2.8, 8, fill);
    if (!talks) continue;
    // the case for up, the case for down
    const by = 58.5;
    box(X - 7, by, 14, 9.4, ink(1));
    for (let row = 0; row < 4; row++) {
      const half = d < 0 ? row + 1 : 4 - row;
      box(X - half, by - 1.6 - row * 1.6, half * 2, 1.8, "#000");
    }
  }
  // the gavel
  const hit = verdict ? Math.min(1, (now - 3.8) / 0.14) : 0;
  const a = -0.95 + hit * 0.95 + (verdict ? Math.sin(Math.min(1, (now - 3.94) / 0.25) * Math.PI) * -0.2 : Math.sin(t * 2) * 0.06);
  box(-8, 3, 16, 3, ink(0.8));
  c.save();
  c.translate(x + 13 * u, base - 7 * u);
  c.rotate(-a - 0.02);
  c.scale(-1, 1);
  c.fillStyle = ink(1);
  c.fillRect(0, -1.2 * u, 15 * u, 2.4 * u);
  c.fillStyle = "#000";
  c.fillRect(9 * u, -6.6 * u, 9 * u, 11.6 * u);
  c.fillStyle = hot(1);
  c.fillRect(10 * u, -5.6 * u, 7 * u, 9.6 * u);
  c.restore();
  if (hit === 1 && now < 4.3)
    for (let i = 0; i < 6; i++) {
      const b = Math.PI + (i / 5) * Math.PI;
      const r = 11 + (now - 3.94) * 26;
      box(Math.cos(b) * r - 1, 4 - Math.sin(b) * r * 0.7, 2, 2, hot(1));
    }
  prize(c, w, h, t, "gold", ["1ST PLACE"], "STOCK DEFENDER");
};

/** Hack Western: two firsts, for Uncle, who is very pleased with himself. */
const western: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 230);
  const lift = Math.sin(t * 3) * 1.2 * u;
  for (let i = 0; i < 26; i++) {
    c.fillStyle = i % 2 ? hot(0.9) : ink(0.9);
    c.fillRect(rnd(i + 20) * w + Math.sin(t * 2 + i) * 4, mod(rnd(i) * h + t * (9 + rnd(i + 5) * 14), h + 6) - 3, 2, 2);
  }
  elder(c, w / 2, h / 2 + 3 * u + lift, u * 1.15, t, Math.abs(Math.sin(t * 5)) * (mod(t, 4) < 2 ? 1 : 0));
  const small = w < 260;
  const side = small ? w * 0.29 : Math.min(w * 0.31, 122 * u);
  const labels = [["1ST", "CANADA LIFE"], ["1ST", "MLH BEST USE", "OF ENTIRE"]];
  labels.forEach((text, i) => {
    const x = w / 2 + (i ? 1 : -1) * side;
    const rows = text.slice(1);
    const under = 20;
    const tall = Math.min(h - under - 5, 62, w * 0.22);
    const foot = h - under - 1;
    // clear the confetti from behind the words
    const wide = Math.max(...rows.map((row) => letter(row).w));
    c.fillStyle = "#000";
    c.fillRect(x - wide / 2 - 3, foot + 1, wide + 6, 19);
    cup(c, x, foot + (i ? -lift : lift) * 0.5, tall, "gold", t + i);
    rows.forEach((row, j) => words(c, row, x, foot + 3 + j * 9, 1, ink(1), true));
  });
};

/** Stupid Ideas, 2nd: Chud GO, where you catch your friends. */
const chud: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 190);
  const x = w * 0.21;
  const base = h / 2 + 28 * u;
  const now = mod(t, 5.2);
  const X = (px: number) => x + px * u;
  const Y = (py: number) => base - py * u;
  const box = (px: number, py: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(X(px), Y(py), bw * u, bh * u);
  };
  // a patch of grass
  c.fillStyle = ink(0.3);
  c.beginPath();
  c.ellipse(x, Y(5), 38 * u, 6 * u, 0, 0, TAU);
  c.fill();
  const caught = now > 1.7;
  const gone = clamp01((now - 1.7) / 0.35);
  if (gone < 1) {
    // the friend, who has not agreed to this
    const s = 1 - gone;
    const hop = Math.abs(Math.sin(now * 6)) * 4 * (caught ? 0 : 1);
    const at = (px: number, py: number): [number, number] => [X(15 + (px - 15) * s), Y(24 + (py + hop - 24) * s)];
    const wave = Math.sin(now * 18) * 3;
    line(c, ink(1), 3 * u * s, [at(12, 6), at(15, 16), at(18, 6)]);
    line(c, ink(1), 5 * u * s, [at(15, 15), at(15, 27)]);
    line(c, ink(1), 2.4 * u * s, [at(6, 31 + wave), at(15, 25), at(24, 31 - wave)]);
    dot(c, ...at(15, 35), 6.6 * u * s, ink(1));
    c.fillStyle = "#000";
    for (const d of [-1, 1]) c.fillRect(at(15 + d * 2.6, 36)[0] - u, at(15, 37.5)[1], 1.8 * u * s, 2.6 * u * s);
    dot(c, ...at(15, 32), 1.6 * u * s, "#000");
  }
  // the ball: thrown, opens, drops, rocks three times
  const flight = clamp01((now - 0.9) / 0.8);
  const land = clamp01((now - 2.05) / 0.35);
  const rock = now > 2.6 && now < 4.1 ? Math.sin((now - 2.6) * TAU * 2) * 0.45 * (mod(now - 2.6, 0.5) < 0.42 ? 1 : 0) : 0;
  const bx = caught ? 15 : -28 + 43 * flight;
  const by = caught ? 27 - land * land * 19 : 12 + 15 * flight + Math.sin(flight * Math.PI) * 24;
  const r = 7 * u;
  c.save();
  c.translate(X(bx), Y(by));
  c.rotate(caught ? rock : flight * 9);
  dot(c, 0, 0, r + 1.5, "#000");
  dot(c, 0, 0, r, ink(1));
  c.fillStyle = hot(1);
  c.beginPath();
  c.arc(0, 0, r, Math.PI, TAU);
  c.fill();
  c.fillStyle = "#000";
  c.fillRect(-r, -u, r * 2, 2 * u);
  dot(c, 0, 0, 2.8 * u, "#000");
  dot(c, 0, 0, 1.7 * u, now > 4.1 ? hot(1) : ink(1));
  c.restore();
  if (gone > 0 && gone < 1) line(c, hot(1), 2 * u, [[X(15), Y(27)], [X(15 + Math.sin(t * 50) * 4), Y(34)]]);
  if (now > 4.1)
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.1 + i * 0.2);
      const far = 11 + clamp01((now - 4.1) / 0.4) * 9;
      box(15 + Math.cos(a) * far - 1.5, 9 - Math.sin(a) * far + 1.5, 3, 3, i % 2 ? ink(1) : hot(1));
    }
  prize(c, w, h, t, "silver", ["2ND", "OVERALL"], "CHUD GO");
};

/** Battle of the Schools: the crowd picked it, so the votes drop into the box. */
const crowd: Draw = (c, w, h, t) => {
  const u = Math.min(h / 60, w / 190);
  const x = w * 0.21;
  const base = h / 2 + 30 * u;
  const heart = (px: number, py: number, s: number, fill: string) => {
    const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
    c.fillStyle = fill;
    rows.forEach((row, j) => [...row].forEach((on, i) => on === "#" && c.fillRect(Math.round(px + (i - 3.5) * s), Math.round(py + (j - 3) * s), Math.ceil(s), Math.ceil(s))));
  };
  const box = (px: number, py: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(x + px * u, base - (py + bh) * u, bw * u, bh * u);
  };
  // each vote drops through the slot, and the box jumps when one lands
  const thud = mod(t * 1.1, 1);
  const jump = thud < 0.18 ? Math.sin((thud / 0.18) * Math.PI) * 1.6 : 0;
  for (let i = 0; i < 4; i++) {
    const k = mod(t * 0.275 + i / 4, 1);
    const y = 62 - k * k * 36;
    const swing = Math.sin(k * 9 + i * 2) * (1 - k) * 16;
    if (y > 27) heart(x + swing * u, base - y * u, 1.5 * u, i % 2 ? ink(1) : hot(1));
  }
  box(-27, 2 + jump, 54, 24, "#000");
  box(-25, 3 + jump, 50, 20, ink(0.55));
  box(-28, 22 + jump, 56, 5, ink(1));
  box(-9, 25 + jump, 18, 2, "#000");
  box(-13, 5 + jump, 26, 15, "#000");
  heart(x + 0.5 * u, base - (12.5 + jump) * u, 1.7 * u, hot(1));
  prize(c, w, h, t, "bronze", ["COMMUNITY", "CHOICE"], "ARTERY FINDER");
};

/** The resume, coming off the printer. Finished copies hang on the wall. */
const printer: Draw = (c, w, h, t) => {
  const u = h / 60;
  const mid = w / 2 / u;
  const box = (x: number, y: number, bw: number, bh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect((mid + x) * u, y * u, bw * u, bh * u);
  };
  const page = (x: number, y: number, s: number) => {
    box(x - 13 * s, y, 26 * s, 34 * s, ink(1));
    box(x - 8 * s, y + 3 * s, 16 * s, 2.6 * s, hot(1));
    for (let i = 0; i < 7; i++) {
      const head = i % 3 === 0;
      box(x - 10 * s, y + (8.4 + i * 3.5) * s, (head ? 8 : 20 - rnd(i + 3) * 6) * s, (head ? 1.8 : 1.2) * s, "#000");
    }
  };
  box(-mid, 56, w / u, 1, ink(0.6));
  if (mid > 80)
    for (const [x, tilt] of [[-104, 0], [-68, 2], [68, 2], [104, 0]]) {
      if (Math.abs(x) + 14 > mid) continue;
      page(x, 9 + tilt, 0.95);
      box(x - 1.5, 7 + tilt, 3, 3, hot(1));
    }
  // it stops for each line, like the real ones do
  const k = mod(t / 5, 1);
  const lines = 9;
  const fed = k < 0.72 ? (Math.floor((k / 0.72) * lines) + clamp01(mod((k / 0.72) * lines, 1) * 2.5)) / lines : 1;
  const away = clamp01((k - 0.84) / 0.16);
  page(0, 33 - fed * 28 - away * away * 50, 1);
  // the printer stands in front of what it hasn't printed yet
  box(-27, 33, 54, 23, "#000");
  box(-26, 34, 52, 22, ink(0.9));
  box(-26, 34, 52, 2.4, "#000");
  box(-20, 44, 40, 8, "#000");
  box(-16, 49, 32, 1.6, ink(0.6));
  const busy = k < 0.72;
  box(16, 39, 5, 2.4, busy && Math.floor(t * 6) % 2 ? "#000" : hot(1));
  box(-21, 39, 12, 2, "#000");
};

/** The hoop picture's sizes: the ball, and the floor it bounces on. */
export function hoop(w: number, h: number) {
  const u = Math.min(h, w * 0.4); // keeps the ball in proportion on tall screens
  return { u, r: u * 0.2, x: w * 0.28, floor: h - Math.max(6, Math.round(h * 0.13)) };
}

/** When the ball hits each word, and when it lands in the hoop picture, in seconds. */
const HITS = [0.34, 0.62, 1.04, 1.32];
export const WELCOME = 2.15;
/** The first thing the picture says. A basketball bounces across the screen and knocks each word in, then it goes up and
 * comes down as the ball in the hoop picture. Here `t` starts at 0 when the welcome does. */
const welcome: Draw = (c, w, h, t) => {
  // bulbs run round the edge, like the sign outside an arena
  const [across, down] = [Math.floor((w - 8) / 8), Math.floor((h - 8) / 8)];
  const [gx, gy] = [(w - 8) / across, (h - 8) / down];
  const bulb = (n: number, x: number, y: number) => {
    const on = mod(n - Math.floor(t * 14), 4) === 0;
    c.fillStyle = on ? hot(1) : ink(0.5);
    const s = on ? 3 : 2;
    c.fillRect(Math.round(x), Math.round(y), s, s);
  };
  for (let i = 0; i < across; i++) {
    bulb(i, 3 + i * gx, 3);
    bulb(across + down + i, w - 5 - i * gx, h - 5);
  }
  for (let j = 0; j < down; j++) {
    bulb(across + j, w - 5, 3 + j * gy);
    bulb(across * 2 + down + j, 3, h - 5 - j * gy);
  }

  const lines = site.welcome;
  const wide = Math.max(...lines.map((line) => letter(line.join(" ")).w));
  const fit = (rows: number) => Math.max(1, Math.floor(Math.min((w - 26) / wide, (h - 20) / (rows * 9 - 2))));
  // a wide, short picture shows one line at a time, so the words can be big
  const rows = fit(lines.length) < fit(1) ? 1 : lines.length;
  const scale = fit(rows);
  const top = Math.round((h - (rows * 9 - 2) * scale) / 2);
  const spots = lines.flatMap((line, row) => {
    let x = Math.round((w - letter(line.join(" ")).w * scale) / 2);
    return line.map((word) => {
      const left = x;
      x += (word.length * 6 + 4) * scale;
      return { word, left, row, top: top + (rows > 1 ? row * 9 * scale : 0), x: left + ((word.length * 6 - 1) * scale) / 2 };
    });
  });
  const off = spots.map(({ row }) => (rows > 1 ? Infinity : (HITS[spots.findIndex((s) => s.row > row)] ?? Infinity) - 0.2)); // just before the next line takes its place
  spots.forEach(({ word, left, top, x }, i) => {
    const since = t - HITS[i];
    if (since < 0) return;
    // it spreads from where the ball hit: every letter jumps, orange, and comes down cream
    [...word].forEach((char, n) => {
      const at = left + n * 6 * scale;
      const k = (since - Math.abs(at + 2.5 * scale - x) / (w * 1.5)) / 0.3;
      if (k < 0) return;
      // a little hop, and it falls out of the picture, from the left
      const out = Math.max(0, t - off[i] - at / (w * 8));
      const fall = out * out * h * 46 - out * h * 2.4;
      if (fall > h) return;
      words(c, char, at, top + Math.round(fall - Math.sin(clamp01(k) * Math.PI) * 2.2 * scale), scale, k < 0.75 ? hot(1) : ink(1));
    });
    // and a few dots fly off
    for (let n = 0; n < 10 && since < 0.3; n++) {
      const a = (n / 10) * TAU;
      const far = (4 + since * 60) * (h / 62);
      c.fillStyle = n % 2 ? ink(1) : hot(1);
      c.fillRect(Math.round(x + Math.cos(a) * far * 1.5), Math.round(top + 3.5 * scale + Math.sin(a) * far), 2, 2);
    }
  });

  if (t >= WELCOME) return; // from here it's the hoop picture's ball
  const end = hoop(w, h);
  const small = Math.max(5, scale * 2.6);
  const stops = [{ at: 0, x: w * 0.1, y: -small * 2, r: small }, ...spots.map((s, i) => ({ at: HITS[i], x: s.x, y: s.top + 3.5 * scale, r: small })), { at: WELCOME, x: end.x, y: end.floor - end.r, r: end.r }];
  const n = Math.max(1, stops.findIndex((s) => s.at > t));
  const [a, b] = [stops[n - 1], stops[n]];
  const k = clamp01((t - a.at) / (b.at - a.at));
  const over = n === 1 ? 0 : n === stops.length - 1 ? h * 1.25 : h * 0.42;
  const r = a.r + (b.r - a.r) * k;
  const x = a.x + (b.x - a.x) * k;
  const y = a.y + (b.y - a.y) * (n === 1 ? k * k : k) - 4 * over * k * (1 - k);
  dot(c, x, y, r + 2, "#000");
  for (let j = Math.floor(-r); j <= r; j++)
    for (let i = Math.floor(-r); i <= r; i++) {
      const v = ballShade(i / r, j / r, t * 9);
      if (v < 0) continue;
      c.fillStyle = hot(v / 255);
      c.fillRect(Math.round(x + i), Math.round(y + j), 1, 1);
    }
};

export const scenes: Record<Exclude<SceneName, "ball">, Draw> = {
  campus, globe, routes, modules, skyline, lidar, drone, future, music, trophy, gym, chess, bridge, airball, agents, city, chart, artery, reel, room, mail, waterloo, cursor, western, chud, crowd, printer, welcome,
};

/** What's behind each scene, so every one is a solid, lit picture. The ones left out fill the frame themselves. */
type Set = "room" | "stage" | "dusk" | "night" | "stars";
const SETS: Partial<Record<SceneName, Set>> = {
  campus: "dusk", waterloo: "dusk", mail: "dusk", drone: "stars", bridge: "dusk", lidar: "stars", globe: "night",
  modules: "room", future: "room", gym: "room", agents: "room", reel: "room", room: "room", printer: "room",
  music: "stage", chess: "stage", cursor: "stage", western: "stage", chud: "stage", crowd: "stage", chart: "stage", artery: "stage", routes: "stage", welcome: "stage",
};

function backdrop(c: Ctx, w: number, h: number, set: Set, t: number) {
  if (set === "dusk") {
    // the last light sits on the horizon
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [at, v] of [[0, 0.02], [0.35, 0.05], [0.7, 0.14], [1, 0.3]]) g.addColorStop(at, ink(v));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    return;
  }
  if (set === "night" || set === "stars") {
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.4);
    g.addColorStop(0, ink(set === "night" ? 0.24 : 0));
    g.addColorStop(1, ink(0));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 6; i++) {
      c.fillStyle = ink(mod(t * 0.3 + rnd(i), 1) < 0.1 ? 0.2 : 1);
      c.fillRect(Math.round(rnd(i + 40) * w), Math.round(rnd(i + 90) * h * 0.9), 1, 1);
    }
    return;
  }
  // a lamp on the wall behind: one wide pool of light, or one per stretch of wall in a room
  const lamps = set === "room" ? Math.max(1, Math.round(w / 110)) : 1;
  c.fillStyle = ink(set === "room" ? 0.06 : 0);
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < lamps; i++) {
    const x = (w * (i + 0.5)) / lamps;
    const wide = lamps > 1 ? w / lamps / 1.7 : w * 0.5;
    c.save();
    c.translate(x, set === "room" ? 0 : h / 2);
    c.scale(wide, h * (set === "room" ? 0.95 : 0.8));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, ink(set === "room" ? 0.24 : 0.17));
    g.addColorStop(0.5, ink(set === "room" ? 0.11 : 0.09));
    g.addColorStop(1, ink(0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.globalCompositeOperation = "source-over";
}

let layer: Ctx | null = null;
let halo: Ctx | null = null;
/** Draws a scene in front of its backdrop, with a thin dark edge round everything so the shapes stay clean. */
export function show(name: Exclude<SceneName, "ball">, c: Ctx, w: number, h: number, t: number) {
  const set = SETS[name];
  layer ??= document.createElement("canvas").getContext("2d");
  halo ??= document.createElement("canvas").getContext("2d");
  if (!set || !layer || !halo) return scenes[name](c, w, h, t);
  layer.canvas.width = halo.canvas.width = w;
  layer.canvas.height = halo.canvas.height = h;
  scenes[name](layer, w, h, t);
  for (const [x, y] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2], [-1, 0], [1, 0]]) halo.drawImage(layer.canvas, x, y);
  halo.globalCompositeOperation = "source-in";
  halo.fillStyle = "#000";
  halo.fillRect(0, 0, w, h);
  backdrop(c, w, h, set, t);
  c.drawImage(halo.canvas, 0, 0);
  c.drawImage(layer.canvas, 0, 0);
}

/** Dribbles under the cursor. Click to shoot. */
let painted: { key: string; canvas: HTMLCanvasElement } | null = null;
/** Where the big ball bounces. Nothing in it moves, so it's drawn once for each size and theme. */
function arena(c: Ctx, w: number, h: number, back: number, rim: { x: number; y: number; half: number }) {
  const key = [w, h, back, rim.x, paper].join();
  if (painted?.key !== key) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    paintArena(pen, w, h, back, rim);
    painted = { key, canvas };
  }
  c.drawImage(painted.canvas, 0, 0);
}
/** A full arena just before tip-off: a dark roof, a glow over the far stands, the crowd dark against it, a floor that shines. */
function paintArena(c: Ctx, w: number, h: number, back: number, rim: { x: number; y: number; half: number }) {
  const lamps = 7;
  const lamp = (i: number) => (w * (i + 0.5)) / lamps;
  for (let y = 0; y < back; y++)
    for (let x = 0; x < w; x++) {
      const side = Math.abs(x / w - 0.5) * 2;
      c.fillStyle = ink((y / (back - 6)) ** 1.8 * (1 - side ** 2 * 0.5) * 1.1);
      c.fillRect(x, y, 1, 1);
    }
  // the front row, from the shoulders up. A low picture has no room for heads, so it keeps the clean glow
  const r = Math.max(3.4, back * 0.055);
  for (let x = -r, n = 0; back > 45 && x < w + r * 3; x += r * 3.3, n++) {
    const px = x + (rnd(n + 3) - 0.5) * r;
    const py = back - 7 - r * 1.9 - rnd(n * 3 + 5) * r * 0.9;
    dot(c, px, py, r, "#000");
    c.beginPath();
    c.ellipse(px, back - 4, r * 1.6, back - 4 - py - r * 0.9, 0, 0, TAU);
    c.fill();
  }
  // the lamps
  for (let i = 0; i < lamps; i++) {
    c.fillStyle = ink(1);
    c.fillRect(Math.round(lamp(i)) - 4, 3, 8, 2);
  }
  dot(c, rim.x, rim.y + rim.half * 0.4, rim.half * 1.35, "#000"); // clear air behind the net
  // the boards along the floor
  c.fillStyle = "#000";
  c.fillRect(0, back - 7, w, 7);
  c.fillStyle = ink(0.75);
  c.fillRect(0, back - 6, w, 1);
  // hardwood: planks running away from us, with the lamps shining in the varnish
  const deep = h - back;
  for (let y = 0; y < deep; y++)
    for (let x = 0; x < w; x++) {
      const k = y / deep;
      const plank = Math.floor(((x - w / 2) / (0.55 + k * 0.6) + 2000) / 13);
      let shine = 0;
      for (let i = 0; i < lamps; i++) shine = Math.max(shine, 1 - Math.abs(x - (w / 2 + (lamp(i) - w / 2) * (0.92 + k * 0.16))) / (w / lamps / 1.7));
      const edge = 1 - Math.abs(x / w - 0.5) * 0.7;
      c.fillStyle = ink((0.34 + Math.max(0, shine) * 0.62 * (1 - k * 0.45) - rnd(plank) * 0.13) * edge);
      c.fillRect(x, back + y, 1, 1);
    }
  // the lane under the hoop
  const flat = (x: number, k: number): [number, number] => [w / 2 + (x - w / 2) * (0.92 + k * 0.16), back + deep * k];
  const end = rim.x + rim.half + 9;
  line(c, "#000", 1, [flat(end, 0.2), flat(end - w * 0.24, 0.2), flat(end - w * 0.24, 0.8), flat(end, 0.8)]);
}

export class Ball {
  made = 0;
  onScore: ((x: number, y: number) => void) | null = null;
  private x = -1;
  private y = 0;
  private spin = 0;
  private r = 0;
  private last = 0;
  private shot: { t0: number; x: number; y: number; bounces: number; scored: boolean } | null = null;
  private up = -1; // height off the floor
  private vx = 0;
  private vy = 0; // upwards
  private turn = 0; // how fast it spins; to the right is positive
  private hop = 0; // how high the next dribble goes
  private squash = 0;
  private net = { pull: 0, v: 0 };
  private sprite: HTMLCanvasElement | null = null;
  private wild: number | null = null;

  /** It comes down from the welcome, onto its own spot. */
  land() {
    this.shot = null;
    this.fresh = true;
  }
  private fresh = false;

  shoot(t: number) {
    if (this.shot || this.x < 0) return;
    this.shot = { t0: t, x: this.x, y: this.y, bounces: 0, scored: false };
  }

  /** The 404 page: every shot sails over the backboard. */
  miss(c: Ctx, w: number, h: number, t: number) {
    this.wild = mod(t, 3.4);
    this.draw(c, w, h, t, null);
  }

  draw(c: Ctx, w: number, h: number, t: number, aim: number | null) {
    const dt = Math.min(0.05, Math.max(0, t - this.last));
    this.last = t;
    const { u, r, x, floor } = hoop(w, h);
    const half = r * 1.25;
    const rim = { x: Math.min(w * 0.85, w - half - 14), y: floor - u * 0.62, half };
    if (this.x < 0) this.x = x;

    const fall = u * 5.2; // gravity
    if (this.fresh) {
      // it has just come down, so it bounces
      this.fresh = false;
      [this.x, this.up, this.vx, this.vy] = [x, 0, 0, -Math.sqrt(2 * fall * u * 0.6)];
    }
    if (this.up < 0) this.up = u * 0.2;
    if (this.wild !== null) {
      const k = this.wild / 1.5;
      const from = w * 0.24;
      this.x = from + (rim.x + rim.half + u * 0.5 - from) * k;
      const start = floor - r * 1.4;
      this.y = k < 1 ? start - 4 * h * 0.62 * k * (1 - k) : floor - r - Math.abs(Math.sin((k - 1) * 5)) * u * 0.25 * Math.max(0, 1 - (k - 1));
      this.spin -= dt * 7;
    } else if (this.shot && !this.shot.scored) {
      // one clean arc: up to the peak, which stays in the picture, and down into the rim
      const s = this.shot;
      const flight = 1;
      const peak = Math.min(s.y - 1, Math.max(r * 0.75, rim.y - u * 0.5));
      const [rise, sink] = [Math.sqrt(s.y - peak), Math.sqrt(rim.y - peak)];
      const k = Math.min(1, (t - s.t0) / flight);
      const from = k * (rise + sink) - rise;
      this.x = s.x + (rim.x - s.x) * k;
      this.y = peak + from * from;
      this.turn = -9; // backspin, off the fingertips
      this.spin += this.turn * dt;
      if (k === 1) {
        s.scored = true;
        this.made++;
        this.onScore?.(rim.x, rim.y);
        this.up = floor - r - rim.y;
        this.vx = (rim.x - s.x) / flight;
        this.vy = (-2 * sink * (rise + sink)) / flight;
      }
    } else {
      for (let n = 0; n < 4; n++) this.roll(dt / 4, { w, u, r, fall, rim, floor, aim });
      this.y = floor - r - this.up;
    }

    arena(c, w, h, Math.round(floor - h * 0.13), rim);
    const near = 1 - Math.min(1, Math.max(0, (floor - r - this.y) / h));
    c.fillStyle = tone(0.12);
    c.fillRect(this.x - r * near, floor + 1, r * 2 * near, 2);

    dot(c, this.x, this.y, r + 3, "#000"); // clear air round the ball
    // backboard, pole, back of the rim
    c.fillStyle = tone(0.3);
    c.fillRect(rim.x + rim.half + 9, rim.y - u * 0.02, 4, floor - rim.y);
    c.fillStyle = tone(1);
    c.fillRect(rim.x + rim.half + 5, rim.y - u * 0.31, 4, u * 0.37);
    c.fillStyle = hot(1);
    c.fillRect(rim.x + rim.half, rim.y - 1, 6, 2);
    this.sphere(c, r);
    this.cords(c, rim, u, this.net.pull, 1);
    c.fillStyle = hot(1);
    c.fillRect(rim.x - rim.half, rim.y - 1, rim.half * 2, 2.5);
  }

  /** A moment of the ball being a ball: through the net, off the floor, and back into the dribble. */
  private roll(dt: number, at: { w: number; u: number; r: number; fall: number; rim: { x: number; y: number }; floor: number; aim: number | null }) {
    const { w, u, r, fall, rim, floor, aim } = at;
    const s = this.shot;
    const y = floor - r - this.up;
    const caught = s !== null && !s.bounces && y < rim.y + u * 0.27;
    this.vy -= fall * dt;
    if (caught) {
      // the net takes the speed out of it
      this.vx *= Math.exp(-16 * dt);
      this.vy *= Math.exp(-3.5 * dt);
      this.x += (rim.x - this.x) * 12 * dt;
    }
    // and is dragged down with it, then springs back
    this.net.v += ((caught ? 1 : 0) - this.net.pull) * 420 * dt - this.net.v * 9 * dt;
    this.net.pull += this.net.v * dt;

    if (!s) {
      // dribbling: it follows the cursor, and rolls the way it goes
      const to = Math.min(w * 0.72, Math.max(r + 4, aim ?? w * 0.28));
      const want = Math.max(-w * 0.9, Math.min(w * 0.9, (to - this.x) * 4));
      this.vx += (want - this.vx) * Math.min(1, dt * 7);
      this.turn += (this.vx / r + 0.7 - this.turn) * Math.min(1, dt * 7);
    }
    this.x += this.vx * dt;
    this.spin += this.turn * dt;
    this.up += this.vy * dt;
    this.squash *= Math.exp(-16 * dt);
    if (this.up > 0 || this.vy > 0) return;

    // the floor
    this.up = 0;
    const hit = -this.vy;
    this.squash = Math.min(0.16, (hit / u) * 0.07);
    if (s) {
      this.vy = hit * 0.74;
      // backspin grips the floor and sends it back where it came from
      const slip = this.vx - this.turn * r;
      this.vx -= slip * 0.4;
      this.turn += (slip * 0.45) / r;
      if (++s.bounces < 3) return;
      this.shot = null;
      this.hop = (this.vy * this.vy) / (2 * fall);
    }
    // each push brings the dribble back up a little
    this.hop += (u * 0.42 - this.hop) * 0.5;
    this.vy = Math.sqrt(2 * fall * this.hop);
  }

  private cords(c: Ctx, rim: { x: number; y: number; half: number }, h: number, swish: number, v: number) {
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

  /** Where it is, in art pixels. */
  get spot() {
    return { x: this.x, y: this.y, r: this.r, spin: this.spin };
  }

  private sphere(c: Ctx, r: number) {
    this.r = r;
    const size = Math.ceil(r * 2) + 2;
    this.sprite ??= document.createElement("canvas");
    const s = this.sprite;
    if (s.width !== size) s.width = s.height = size;
    const g = s.getContext("2d");
    if (!g) return;
    const img = g.createImageData(size, size);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const shade = ballShade((i + 0.5 - size / 2) / r, (j + 0.5 - size / 2) / r, this.spin);
        if (shade < 0) continue;
        const k = (j * size + i) * 4;
        img.data[k + 1] = shade;
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    // it flattens for a moment when it lands
    const [wide, tall] = [Math.round(size * (1 + this.squash)), Math.round(size * (1 - this.squash))];
    c.drawImage(s, Math.round(this.x - wide / 2), Math.round(this.y + size / 2 - tall), wide, tall);
  }
}
