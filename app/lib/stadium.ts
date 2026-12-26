// A small stadium in 3D, drawn as grey polygons and then turned into dots.
// Red channel = ink, green channel = accent, like the scenes. Units are feet, z is up.
import { courtScale, LINES, MARKS, STROKES, upright } from "./court";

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
  /** 0 outside, 1 straight above the court. */
  fly: number;
  /** How far the ring of light from the ball's bounce has spread, in feet. 0 before it lands. */
  ring: number;
  /** Only the lines themselves, without the glow, as on narrow windows. */
  thin: boolean;
};

export function drawStadium(c: CanvasRenderingContext2D, w: number, h: number, { fly, ring, thin }: Shot) {
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);

  const scale = courtScale(w, h);
  const focal = scale * END;
  // start far enough out to fit the whole building
  const start = focal / ((w * (w > h ? Math.min(0.46, (h / w) * 0.8) : 0.84)) / 280);
  const near = smooth(fly) ** 1.15;
  const far = start * (END / start) ** near;
  // it opens looking down into the building, already on its way in
  const pitch = mix(0.6, Math.PI / 2, smooth(fly * 1.25));
  // on a phone it finishes sideways, like the court behind the page
  const turn = Math.sin(Math.PI * mix(0.17, 1, smooth(fly * 1.05))) * 0.8 + (upright(w, h) ? (Math.PI / 2) * smooth(fly * 1.1) : 0);
  const lift = mix(22, 0, smooth(fly * 1.3));
  const cy = h * mix(0.6, 0.5, smooth(fly));
  const [sp, cp, st, ct] = [Math.sin(pitch), Math.cos(pitch), Math.sin(turn), Math.cos(turn)];

  const eye: P3 = [0, far * cp, lift + far * sp];
  const spin = ([x, y, z]: P3): P3 => [x * ct - y * st, x * st + y * ct, z];
  const project = (p: P3): P3 => {
    const [x, y, z] = spin(p);
    const up = z - lift;
    const d = far - (y * cp + up * sp);
    return [w / 2 + (focal * x) / d, cy - (focal * (up * cp - y * sp)) / d, d];
  };

  // court floor and lines: they draw themselves in on the way down
  const poly = (points: P3[], fill: string) => {
    if (points.some((p) => p[2] < 6)) return;
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };
  // the arena is dim until the light reaches it, and brightest right where the ring passes
  const lit = (feet: number) => mix(0.36, 1, ring ? smooth((ring - feet) / 16) : 0);
  const flash = (feet: number) => (ring ? Math.max(0, 1 - Math.abs(ring - feet) / 13) : 0);
  const above = sp > 0.3;
  if (above) {
    const glow = 1 - smooth((fly - 0.7) / 0.28);
    poly([[-54, -32, 0], [54, -32, 0], [54, 32, 0], [-54, 32, 0]].map((p) => project(p as P3)), ink(0.16 * glow));
    for (const e of [-1, 1]) poly([[47 * e, -8, 0], [28 * e, -8, 0], [28 * e, 8, 0], [47 * e, 8, 0]].map((p) => project(p as P3)), hot(0.55 * glow * lit(38)));
    const size = END / far;
    c.lineJoin = "round";
    for (const [width, bright] of thin ? STROKES.slice(-1) : STROKES) {
      c.strokeStyle = `rgb(255 0 0 / ${bright})`;
      c.lineWidth = Math.max(width * size, width < 2 ? 1 : 0);
      c.beginPath();
      LINES.forEach((points) => {
        // the ring draws the lines as it goes
        let drawing = false;
        for (const [px, py] of points) {
          const reached = Math.hypot(px, py) < ring;
          if (reached) {
            const [x, y] = project([px, py, 0]);
            if (drawing) c.lineTo(x, y);
            else c.moveTo(x, y);
          }
          drawing = reached;
        }
      });
      c.stroke();
    }
    c.strokeStyle = `rgb(255 0 0 / ${0.7 * smooth((fly - 0.7) / 0.2)})`;
    c.lineWidth = 1.2;
    c.beginPath();
    for (const points of MARKS) points.map(([x, y]) => project([x, y, 0])).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }

  if (ring > 0 && ring < 62) {
    c.strokeStyle = hot(1);
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * TAU;
      const [x, y] = project([Math.cos(a) * ring, Math.sin(a) * ring, 0]);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
  }

  // everything else, furthest first
  const list = [];
  for (const q of QUADS) {
    const m = spin(q.mid);
    const f = spin(q.face);
    if (f[0] * (eye[0] - m[0]) + f[1] * (eye[1] - m[1]) + f[2] * (eye[2] - m[2]) <= 0) continue;
    const at = q.at.map(project);
    list.push({ q, at, d: far - (m[1] * cp + (m[2] - lift) * sp), side: f[0] });
  }
  list.sort((a, b) => b.d - a.d);
  for (const { q, at, side } of list) {
    let fill: string;
    const feet = Math.hypot(q.mid[0], q.mid[1]);
    const up = lit(feet);
    const peak = flash(feet) * 0.6;
    if (q.kind === "seat") {
      const aisle = q.seg % 8 === 0;
      const deck = q.row === 4;
      const crowd = rnd(q.seg * 31 + q.row * 7);
      fill = deck ? hot(0.75 * up + peak) : ink(aisle ? 0.05 : (0.2 + crowd * 0.4 * (1 - q.row / 14)) * up + peak);
    } else if (q.kind === "window") {
      fill = q.seg % 2 ? ink((0.5 - side * 0.14) * up) : hot(up);
    } else if (q.kind === "rim") fill = ink(0.92 * mix(up, 1, 0.25));
    else fill = ink(((q.row ? 0.62 : 0.4) - side * 0.16) * up);
    poly(at, fill);
  }

  /** Where something `z` feet above centre court is on screen, and how big a foot is there. */
  return (z: number) => {
    const [x, y, d] = project([0, 0, z]);
    return { x, y, foot: focal / d };
  };
}
