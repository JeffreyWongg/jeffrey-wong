// Downtown Toronto at night, round the arena: the lake and the expressway in front, the CN Tower and the towers behind.
// Same paint as the arena: red channel = ink, green channel = accent. Units are feet, z is up, the camera looks north (-y).
export type P3 = [number, number, number];
export type View = { project: (p: P3) => P3; spin: (p: P3) => P3; eye: P3; focal: number };
type Ctx = CanvasRenderingContext2D;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ink = (v: number) => `rgb(${Math.round(clamp(v) * 255)} 0 0)`;
const hot = (v: number) => `rgb(0 ${Math.round(clamp(v) * 255)} 0)`;

type Block = { x: number; y: number; w: number; d: number; z: number; tall: number; seed: number; crown?: true };
const BLOCKS: Block[] = [];
const block = (x: number, y: number, w: number, d: number, tall: number, crown?: true) => BLOCKS.push({ x, y, w, d, z: 0, tall, seed: BLOCKS.length + 1, crown });
// the bank towers, then the streets round them. Nothing tall stands between the camera and the arena
block(-60, -262, 62, 52, 300, true);
block(30, -272, 56, 56, 235);
block(-150, -270, 54, 50, 215);
block(250, -268, 58, 54, 265, true);
block(-245, -262, 60, 56, 170);
for (let row = 0; row < 4; row++)
  for (let i = -6; i <= 6; i++) {
    const n = row * 17 + i + 40;
    block(i * 88 + (rnd(n) - 0.5) * 18, -372 - row * 100, 48 + rnd(n + 3) * 18, 46 + rnd(n + 5) * 16, 120 + rnd(n + 9) * 210 * (1 - Math.abs(i) / 11));
  }
for (const side of [-1, 1])
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 4; col++) {
      const n = row * 7 + col + side * 31 + 200;
      if (row === 4 && side > 0 && col === 0) continue;
      block(side * (256 + col * 84), 120 - row * 78, 52 + rnd(n) * 10, 46 + rnd(n + 2) * 8, 40 + rnd(n + 4) * 95 + (4 - row < 2 ? 40 : 0));
    }

/** East to west streets, and the ones that cross them. */
const ROADS: { along: "x" | "y"; at: number; wide: number; lanes: number; from: number; to: number }[] = [
  { along: "x", at: 206, wide: 54, lanes: 4, from: -900, to: 900 }, // the expressway
  { along: "x", at: -206, wide: 34, lanes: 2, from: -900, to: 900 },
  { along: "y", at: -206, wide: 34, lanes: 2, from: -760, to: 178 },
  { along: "y", at: 206, wide: 34, lanes: 2, from: -760, to: 178 },
];
type Car = { road: number; lane: number; start: number; fast: number; long: number; paint: string };
const CARS: Car[] = [];
ROADS.forEach((road, r) => {
  for (let lane = 0; lane < road.lanes; lane++)
    for (let i = 0; i < 15; i++) {
      const n = r * 100 + lane * 20 + i;
      const tram = r === 1 && i % 5 === 2; // a streetcar
      CARS.push({ road: r, lane, start: i * 120 + rnd(n) * 62, fast: r ? 75 : 130 + lane * 14, long: tram ? 66 : 21, paint: tram || n % 4 === 0 ? hot(1) : ink(n % 3 ? 0.95 : 0.6) });
    }
});

const TOWER_Y = -262;
const TOWER_TALL = 430;

/**
 * `part` is what's behind the arena or in front of it. `on` is how far the lights have spread from it, 0 to 1, and `t`
 * is seconds, for the cars.
 */
export function drawCity(c: Ctx, w: number, h: number, view: View, part: "behind" | "front", on: number, t: number) {
  const { project, spin, eye, focal } = view;
  const coarse = w < 200 ? 1.8 : 1; // a phone has room for fewer, bigger windows
  const TOWER = { x: w < h ? 44 : 176, y: TOWER_Y }; // nearer the middle on a narrow screen
  const lit = (x: number, y: number) => clamp(on * 3.2 - Math.hypot(x, y) / 330);
  const poly = (points: P3[], fill: string) => {
    const at = points.map(project);
    if (at.some((p) => p[2] < 20)) return;
    c.fillStyle = fill;
    c.beginPath();
    at.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };
  const spark = (p: P3, feet: number, fill: string, least = 1) => {
    const [x, y, d] = project(p);
    if (d < 20) return;
    const s = Math.max(least, Math.round((feet * focal) / d));
    c.fillStyle = fill;
    c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
  };
  const flat = (x0: number, y0: number, x1: number, y1: number, z = 0): P3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  /** A box, its far faces left out. */
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, side: string, end: string, top: string) => {
    const faces: [P3, P3, P3[], string][] = [
      [[0, 1, 0], [x0, y1, z0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], side],
      [[0, -1, 0], [x0, y0, z0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], side],
      [[1, 0, 0], [x1, y0, z0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], end],
      [[-1, 0, 0], [x0, y0, z0], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], end],
      [[0, 0, 1], [x0, y0, z1], flat(x0, y0, x1, y1, z1), top],
    ];
    return faces.filter(([normal, corner, points, fill]) => {
      const [n, p] = [spin(normal), spin(corner)];
      if (n[0] * (eye[0] - p[0]) + n[1] * (eye[1] - p[1]) + n[2] * (eye[2] - p[2]) <= 0) return false;
      poly(points, fill);
      return true;
    });
  };

  if (part === "behind") {
    // the glow over the city, so the towers stand dark against it
    const [, edge, off] = project([0, -760, 90]);
    if (off > 0 && edge > 0) {
      const g = c.createLinearGradient(0, edge - h * 0.55, 0, edge);
      g.addColorStop(0, ink(0));
      g.addColorStop(0.45, ink(0.1 * on));
      g.addColorStop(1, ink(0.55 * on));
      c.fillStyle = g;
      c.fillRect(0, edge - h * 0.55, w, h * 0.55 + 1);
    }
    // the lake, with the lights of the shore in it
    for (let i = 0; i < 260; i++) {
      const [x, y] = [(rnd(i) - 0.5) * 1100, 262 + rnd(i + 300) ** 1.4 * 420];
      const v = lit(x, y) * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i)));
      const long = 8 + rnd(i + 7) * 22;
      if (v > 0.1) poly(flat(x - long, y, x + long, y + 2.6), ink(v * 0.8));
    }
    for (const { along, at, wide, from, to } of ROADS) {
      const cut = 60;
      for (let a = from; a < to; a += cut) {
        const k = along === "x" ? lit(a, at) : lit(at, a);
        if (!k) continue;
        const strip = (o: number, w: number, a0: number, a1: number) => (along === "x" ? flat(a0, at + o, a1, at + o + w) : flat(at + o, a0, at + o + w, a1));
        poly(strip(-wide / 2, wide, a, Math.min(to, a + cut) + 1), ink(0));
        for (const o of [-wide / 2 - 2, wide / 2]) poly(strip(o, 2.4, a, Math.min(to, a + cut) + 1), ink(0.75 * k));
        poly(strip(-1, 2, a + 8, a + 30), ink(0.9 * k));
      }
    }
    for (const car of CARS) {
      const road = ROADS[car.road];
      const way = car.lane < road.lanes / 2 ? 1 : -1;
      const span = road.to - road.from;
      const run = (((car.start + t * car.fast) % span) + span) % span;
      const a = way > 0 ? road.from + run : road.to - run;
      const o = road.at + ((car.lane + 0.5) / road.lanes - 0.5) * road.wide * way * -1;
      const k = road.along === "x" ? lit(a, o) : lit(o, a);
      if (k < 0.3) continue;
      const put = (f: number, s: number, z: number): P3 => (road.along === "x" ? [a + f * way, o + s, z] : [o + s, a + f * way, z]);
      const half = car.long / 2;
      // what its headlights reach
      poly([put(half, -3, 0), put(half + 30, -8, 0), put(half + 30, 8, 0), put(half, 3, 0)], ink(0.42));
      const [p, q] = [put(-half, -4.5, 0), put(half, 4.5, 0)];
      const sides = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])] as const;
      box(...sides, 0, car.long > 40 ? 12 : 7, car.paint, car.paint, car.paint);
      if (car.long < 40) poly([put(-5, -3, 7.2), put(4, -3, 7.2), put(4, 3, 7.2), put(-5, 3, 7.2)], "#000"); // the windscreen and the roof
      for (const s of [-3, 3]) {
        spark(put(half, s, 4), 2.5, ink(1));
        spark(put(-half, s, 4), 2.5, hot(1));
      }
    }
  }

  // the buildings, furthest first
  const depth = (x: number, y: number) => spin([x, y, 0])[1];
  const list = BLOCKS.filter((b) => (b.y < 60) === (part === "behind") && !(b.y > -300 && b.y < -230 && Math.abs(b.x - TOWER.x) < 54)).map((b) => ({ b, at: depth(b.x, b.y) }));
  const tower = part === "behind" ? depth(TOWER.x, TOWER.y) : Infinity;
  let stood = part !== "behind";
  for (const { b, at } of list.sort((p, q) => p.at - q.at)) {
    if (!stood && at > tower) {
      needle();
      stood = true;
    }
    const k = lit(b.x, b.y);
    if (!k) continue;
    // most of the city is out of the picture most of the time
    const [[ax, ay, ad], [bx, by, bd]] = [project([b.x, b.y, 0]), project([b.x, b.y, b.tall])];
    if (ad < 20 || bd < 20) continue;
    const room = (48 * focal) / Math.min(ad, bd);
    if (Math.max(ax, bx) < -room || Math.min(ax, bx) > w + room || Math.max(ay, by) < -room || Math.min(ay, by) > h + room) continue;
    const [x0, y0, x1, y1] = [b.x - b.w / 2, b.y - b.d / 2, b.x + b.w / 2, b.y + b.d / 2];
    const faces = box(x0, y0, x1, y1, 0, b.tall, "#000", "#000", ink(0.5 * k));
    // its corners, so it stands off the one behind it
    c.strokeStyle = ink(0.55 * k);
    c.lineWidth = 1;
    for (const [normal, , points] of faces) {
      if (normal[2]) continue;
      const at = points.map(project);
      c.beginPath();
      c.moveTo(at[0][0], at[0][1]);
      for (const n of [3, 2, 1]) c.lineTo(at[n][0], at[n][1]);
      c.stroke();
    }
    // a light in every window someone is still working behind. Each face is flat, so its windows are steps between corners
    const lights: [number, number, number][][] = [[], [], []]; // orange, bright, dim
    for (const [normal, , points] of faces) {
      if (normal[2]) continue;
      const wide = normal[1] ? b.w : b.d;
      const across = Math.max(2, Math.round(wide / 17 / coarse));
      const [p, q] = [points[0], points[1]];
      for (let z = b.tall - 13 * coarse, r = 0; z > 6; z -= 19 * coarse, r++)
        for (let i = 0; i < across; i++) {
          const n = b.seed * 91 + r * 13 + i + (normal[1] ? 0 : 500);
          if (rnd(n) > 0.7 / coarse ** 0.5 || rnd(n + 1) > k) continue;
          const f = (i + 0.5) / across;
          const [x, y, d] = project([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z]);
          if (d < 20 || x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
          lights[rnd(n + 2) < 0.1 ? 0 : normal[1] ? 1 : 2].push([x, y, Math.max(1, Math.round((6.5 * focal) / d))]);
        }
    }
    lights.forEach((list, i) => {
      if (!list.length) return;
      c.fillStyle = [hot(1), ink(0.95), ink(0.6)][i];
      for (const [x, y, s] of list) c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    });
    if (b.crown) {
      box(x0 + 8, y0 + 8, x1 - 8, y1 - 8, b.tall, b.tall + 14, ink(0.9 * k), ink(0.5 * k), hot(0.9 * k));
    }
  }
  if (!stood) needle();

  /** The CN Tower: three legs, the pod, the small one above it, and the mast. */
  function needle() {
    const k = lit(TOWER.x, TOWER.y) ** 0.6;
    if (!k) return;
    const P = (r: number, z: number): [number, number, number] => {
      const [x, y, d] = project([TOWER.x, TOWER.y, z]);
      return [x, y, (r * focal) / d];
    };
    /** A round slice of it: how wide at the bottom and at the top, lit from the left. */
    const turned = (z0: number, r0: number, z1: number, r1: number, left: string, right: string) => {
      const [[ax, ay, ar], [bx, by, br]] = [P(r0, z0), P(r1, z1)];
      for (const [from, to, fill] of [[-1, 0.25, left], [0.25, 1, right]] as const) {
        c.fillStyle = fill;
        c.beginPath();
        c.moveTo(ax + from * ar, ay);
        c.lineTo(bx + from * br, by);
        c.lineTo(bx + to * br, by);
        c.lineTo(ax + to * ar, ay);
        c.fill();
      }
    };
    const [full, shade] = [ink(0.95 * k), ink(0.42 * k)];
    turned(0, 23, 70, 13, full, shade);
    turned(70, 13, 268, 6.5, full, shade);
    turned(256, 7, 268, 25, full, shade);
    turned(268, 28, 280, 28, hot(k), hot(0.6 * k));
    turned(280, 25, 292, 13, full, shade);
    turned(292, 7, 345, 5, full, shade);
    turned(338, 11, 348, 11, hot(k), hot(0.6 * k));
    turned(348, 3.6, TOWER_TALL, 1.6, full, full);
    spark([TOWER.x, TOWER.y, TOWER_TALL + 4], 9, hot(k), 2);
  }
}

const MASTS: [number, number][] = [[-142, -104], [142, -104], [142, 104], [-142, 104]];
const MAST = 126;
/** The floodlights at the corners. `on` switches them on one after another. */
export function drawLights(c: Ctx, view: View, back: boolean, on: number) {
  const { project, spin, focal } = view;
  MASTS.forEach(([x, y], i) => {
    if (spin([x, y, 0])[1] < 0 !== back) return;
    const [ax, ay, ad] = project([x, y, 40]);
    const [bx, by, d] = project([x, y, MAST]);
    if (Math.min(ad, d) < 30) return;
    const s = focal / d; // dots to a foot up there
    c.strokeStyle = ink(0.8);
    c.lineWidth = Math.max(1, 3.4 * s);
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
    c.stroke();
    const k = clamp(on * 5 - i);
    const [w, h] = [32 * s, 17 * s];
    if (k) {
      // the light falls in over the stands, and is gone before it reaches the floor
      c.globalCompositeOperation = "lighter";
      const [fx, fy] = project([x * 0.1, y * 0.1, 10]);
      const far = Math.hypot(fx - bx, fy - by) || 1;
      const [nx, ny] = [-(fy - by) / far, (fx - bx) / far];
      const g = c.createLinearGradient(bx, by, fx, fy);
      g.addColorStop(0, ink(0.5 * k));
      g.addColorStop(0.45, ink(0.14 * k));
      g.addColorStop(0.85, ink(0));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(bx - (nx * w) / 2, by - (ny * w) / 2);
      c.lineTo(fx - nx * 62 * s, fy - ny * 62 * s);
      c.lineTo(fx + nx * 62 * s, fy + ny * 62 * s);
      c.lineTo(bx + (nx * w) / 2, by + (ny * w) / 2);
      c.fill();
      const glow = c.createRadialGradient(bx, by, 0, bx, by, 62 * s);
      glow.addColorStop(0, ink(0.8 * k));
      glow.addColorStop(1, ink(0));
      c.fillStyle = glow;
      c.fillRect(bx - 62 * s, by - 62 * s, 124 * s, 124 * s);
      c.globalCompositeOperation = "source-over";
    }
    c.fillStyle = "#000";
    c.fillRect(bx - w / 2 - 1, by - h / 2 - 1, w + 2, h + 2);
    for (let r = 0; r < 3; r++)
      for (let q = 0; q < 5; q++) {
        c.fillStyle = ink(0.25 + 0.75 * k);
        c.fillRect(Math.round(bx - w / 2 + ((q + 0.15) * w) / 5), Math.round(by - h / 2 + ((r + 0.15) * h) / 3), Math.max(1, Math.round((w / 5) * 0.7)), Math.max(1, Math.round((h / 3) * 0.7)));
      }
  });
}
