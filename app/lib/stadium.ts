// A small stadium in 3D, drawn as grey polygons and then turned into dots.
// Red channel = ink, green channel = accent, like the scenes. Units are feet, z is up.
import { courtScale, LINES, STROKES } from "./court";

type P3 = [number, number, number];
type Quad = { at: P3[]; mid: P3; face: P3; kind: "seat" | "wall" | "window" | "rim"; seg: number; row: number };

const SEGS = 80;
const ROWS = 9;
const TOP = 66;
const END = 150; // how high the camera stops above the court
const TAU = Math.PI * 2;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ink = (v: number) => `rgb(${Math.round(clamp(v) * 255)} 0 0)`;
const hot = (v: number) => `rgb(0 ${Math.round(clamp(v) * 255)} 0)`;

/** A rounded rectangle: arenas aren't quite ovals. */
const ring = (rx: number, ry: number, z: number, i: number): P3 => {
  const a = (i / SEGS) * TAU;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [Math.sign(c) * Math.abs(c) ** 0.72 * rx, Math.sign(s) * Math.abs(s) ** 0.72 * ry, z];
};

const QUADS: Quad[] = [];
const strip = (kind: Quad["kind"], row: number, a: P3, b: P3) => {
  for (let i = 0; i < SEGS; i++) {
    const at = [ring(...a, i), ring(...a, i + 1), ring(...b, i + 1), ring(...b, i)];
    const mid = [0, 1, 2].map((k) => (at[0][k] + at[1][k] + at[2][k] + at[3][k]) / 4) as P3;
    const long = Math.hypot(mid[0] / 1.7, mid[1]) || 1;
    const out: P3 = [mid[0] / 1.7 / long, mid[1] / long, 0];
    const face: P3 = kind === "rim" ? [0, 0, 1] : kind === "seat" ? [-out[0] * 0.65, -out[1] * 0.65, 0.76] : out;
    QUADS.push({ at, mid, face, kind, seg: i, row });
  }
};
for (let r = 0; r < ROWS; r++) {
  const at = (k: number): P3 => [mix(58, 124, k / ROWS), mix(36, 92, k / ROWS), 3 + (TOP - 6) * (k / ROWS) ** 1.25];
  strip("seat", r, at(r), at(r + 1));
}
strip("wall", 0, [132, 100, 0], [134, 102, 17]);
strip("window", 0, [134, 102, 17], [138, 106, 50]);
strip("wall", 1, [138, 106, 50], [140, 108, TOP + 4]);
strip("rim", 0, [140, 108, TOP + 4], [124, 92, TOP - 3]);

export type Shot = {
  /** 0 to 1: how many of the arena's windows are lit. */
  loaded: number;
  /** 0 outside, 1 straight above the court. */
  fly: number;
  seconds: number;
};

export function drawStadium(c: CanvasRenderingContext2D, w: number, h: number, { loaded, fly, seconds }: Shot) {
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);

  const scale = courtScale(w, h);
  const focal = scale * END;
  // start far enough out to fit the whole building
  const start = focal / ((w * (w > h ? 0.5 : 0.84)) / 280);
  const near = smooth(fly) ** 1.15;
  const far = start * (END / start) ** near;
  const pitch = mix(0.16, Math.PI / 2, smooth(fly * 1.45));
  // straight on while loading, so the windows fill like a bar; then it swings round on the way in
  const turn = Math.sin(Math.PI * smooth(fly * 1.05)) * 0.8;
  const lift = mix(30, 0, smooth(fly * 1.3));
  const cy = h * mix(0.46, 0.5, smooth(fly));
  const [sp, cp, st, ct] = [Math.sin(pitch), Math.cos(pitch), Math.sin(turn), Math.cos(turn)];

  const eye: P3 = [0, far * cp, lift + far * sp];
  const spin = ([x, y, z]: P3): P3 => [x * ct - y * st, x * st + y * ct, z];
  const project = (p: P3): P3 => {
    const [x, y, z] = spin(p);
    const up = z - lift;
    const d = far - (y * cp + up * sp);
    return [w / 2 + (focal * x) / d, cy - (focal * (up * cp - y * sp)) / d, d];
  };

  // night sky, then the ground
  if (fly < 0.5) {
    const seen = 1 - smooth(fly * 2.4);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = ink((0.35 + rnd(i + 9) * 0.6) * seen * (0.6 + 0.4 * Math.sin(seconds * 2 + i)));
      c.fillRect(Math.floor(rnd(i) * w), Math.floor(rnd(i + 200) * h * 0.55), 1, 1);
    }
  }

  // court floor and lines: they draw themselves in on the way down
  const poly = (points: P3[], fill: string) => {
    if (points.some((p) => p[2] < 6)) return;
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };
  const above = sp > 0.3;
  if (above) {
    const glow = 1 - smooth((fly - 0.7) / 0.28);
    poly([[-54, -32, 0], [54, -32, 0], [54, 32, 0], [-54, 32, 0]].map((p) => project(p as P3)), ink(0.16 * glow));
    for (const e of [-1, 1]) poly([[47 * e, -8, 0], [28 * e, -8, 0], [28 * e, 8, 0], [47 * e, 8, 0]].map((p) => project(p as P3)), hot(0.55 * glow));
    const drawn = smooth((fly - 0.3) / 0.52);
    const size = END / far;
    c.lineJoin = "round";
    for (const [width, bright] of STROKES) {
      c.strokeStyle = `rgb(255 0 0 / ${bright})`;
      c.lineWidth = Math.max(width * size, width < 2 ? 1 : 0);
      c.beginPath();
      LINES.forEach((points) => {
        const last = Math.floor(points.length * drawn);
        for (let i = 0; i < last; i++) {
          const [x, y] = project([points[i][0], points[i][1], 0]);
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
      });
      c.stroke();
    }
  }

  // floodlights: masts behind the building, beams once it is full
  const lights = 1 - smooth((fly - 0.05) * 3.2);
  if (lights > 0) {
    const on = smooth((loaded - 0.9) * 10) * lights;
    for (const e of [-1, 1]) {
      const [, by] = project([150 * e, -70, 0]);
      const [tx, ty] = project([150 * e, -70, 128]);
      const u = Math.max(1, (focal * 5) / far);
      c.fillStyle = `rgb(255 0 0 / ${0.2 * on})`;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(tx - e * u * 40, ty + u * 9);
      c.lineTo(tx - e * u * 30, ty + u * 22);
      c.fill();
      c.fillStyle = ink(0.55 * lights);
      c.fillRect(tx - u * 0.3, ty, Math.max(1, u * 0.6), by - ty);
      c.fillStyle = ink((0.35 + 0.65 * on) * lights);
      c.fillRect(tx - u * 2, ty - u, u * 4, u * 2.4);
    }
    // the street
    c.fillStyle = ink(0.8 * lights);
    c.fillRect(0, Math.round(project([0, 100, 0])[1]), w, 1);
  }

  // everything else, furthest first
  const list = [];
  for (const q of QUADS) {
    const m = spin(q.mid);
    const f = spin(q.face);
    if (f[0] * (eye[0] - m[0]) + f[1] * (eye[1] - m[1]) + f[2] * (eye[2] - m[2]) <= 0) continue;
    const at = q.at.map(project);
    const x = (at[0][0] + at[2][0]) / 2;
    list.push({ q, at, x, d: far - (m[1] * cp + (m[2] - lift) * sp), side: f[0] });
  }
  list.sort((a, b) => b.d - a.d);
  const [left, right] = [w / 2 - (focal * 138) / far, w / 2 + (focal * 138) / far];
  for (const { q, at, x, side } of list) {
    let fill: string;
    if (q.kind === "seat") {
      const aisle = q.seg % 8 === 0;
      const deck = q.row === 4;
      const crowd = rnd(q.seg * 31 + q.row * 7);
      const flash = rnd(q.seg + q.row * 90 + Math.floor(seconds * 9) * 13) > 0.988 && fly > 0.1;
      fill = flash ? ink(1) : deck ? hot(0.75) : ink(aisle ? 0.05 : 0.2 + crowd * 0.4 * (1 - q.row / 14));
    } else if (q.kind === "window") {
      const lit = (x - left) / (right - left) <= loaded * 1.04 - 0.02;
      fill = q.seg % 2 ? ink(0.5 - side * 0.14) : lit ? hot(1) : ink(0.09);
    } else if (q.kind === "rim") fill = ink(0.92);
    else fill = ink((q.row ? 0.62 : 0.4) - side * 0.16);
    poly(at, fill);
  }

  // the sign over the door
  const [x, y, d] = project([0, 112, 74]);
  const r = ((focal * 25) / d) * (1 - smooth((fly - 0.12) * 4));
  if (r > 1) {
    const disc = (size: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, size, 0, TAU);
      c.fill();
    };
    disc(r * 1.16, "#000");
    disc(r, hot(0.25 + 0.75 * smooth(loaded * 1.2)));
    c.save();
    c.clip();
    c.strokeStyle = "#000";
    c.lineWidth = Math.max(1, r * 0.11);
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x + r, y);
    c.moveTo(x, y - r);
    c.lineTo(x, y + r);
    for (const e of [-1, 1]) {
      c.moveTo(x + e * r * 1.5 + r, y);
      c.arc(x + e * r * 1.5, y, r, 0, TAU);
    }
    c.stroke();
    c.restore();
  }
}
