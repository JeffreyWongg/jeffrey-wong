// lil jeff from behind, for the walk out of the tunnel. Red channel = ink, green channel = accent, like the scenes.
// Seven pictures side by side: four steps, standing with the ball at his hip, the ball up over his head, and it gone.
import { ballShade } from "./ball";

export const POSES = 7;
export const TALL = 448;
const ROOM = 64; // above his head, for the ball
export const WIDE = 256;
type Pen = CanvasRenderingContext2D;
const ink = (v: number) => `rgb(${Math.round(v * 255)} 0 0)`;

/** A dark shape with light catching its edge, the way someone looks with an arena in front of them. */
const lump = (c: Pen, body: number, edge: number, draw: () => void, rim = 7) => {
  c.beginPath();
  draw();
  c.fillStyle = ink(body);
  c.fill();
  c.save();
  c.clip();
  const light = c.createLinearGradient(0, 0, 0, 300);
  light.addColorStop(0, ink(edge));
  light.addColorStop(1, ink(edge * 0.55));
  c.strokeStyle = light;
  c.lineWidth = rim;
  c.stroke();
  c.restore();
};

const limb = (c: Pen, points: [number, number][], width: number, body: number, edge: number) => {
  for (const [w, v] of [[width, edge], [width - 7, body]]) {
    c.strokeStyle = ink(v);
    c.lineWidth = w;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
};

const ball = (c: Pen, x: number, y: number, r: number, spin: number) => {
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const v = ballShade(i / r, j / r, spin);
      if (v < 0) continue;
      c.fillStyle = `rgb(0 ${Math.max(8, Math.round(v))} 0)`;
      c.fillRect(x + i, y + j, 1, 1);
    }
};

const pose = (c: Pen, i: number, name: string, family: string) => {
  const step = i < 4 ? Math.sin((i / 4) * Math.PI * 2) : 0;
  const swing = i < 4 ? Math.cos((i / 4) * Math.PI * 2) : 0;
  const up = i > 4;
  c.lineJoin = c.lineCap = "round";
  // legs: the one in the air is shorter from behind, and shows its sole
  for (const side of [-1, 1]) {
    const lifted = Math.max(0, step * side) * 24;
    const x = 128 + side * 23;
    limb(c, [[x, 270], [x + side * 3, 312], [x + side * 2, 352 - lifted]], 38, 0.09, 0.4);
    lump(c, lifted > 8 ? 0.75 : 0.5, 0.95, () => c.roundRect(x - 19 + side * 2, 346 - lifted, 38, lifted > 8 ? 30 : 24, 9), 6);
  }
  c.save();
  c.translate(128, 270 - Math.abs(step) * 5);
  c.rotate(step * 0.025);
  c.translate(-128, -270);
  // the far arm swings; the near one carries the ball
  if (up) {
    limb(c, [[72, 196], [42, 118], [92, 22]], 34, 0.13, 0.6);
    limb(c, [[184, 196], [214, 118], [164, 22]], 34, 0.13, 0.6);
  } else {
    limb(c, [[72, 190], [50 - swing * 3, 228], [58 + swing * 7, 262 - Math.abs(swing) * 6]], 34, 0.13, 0.6);
    c.fillStyle = ink(0.8);
    c.beginPath();
    c.arc(58 + swing * 7, 270 - Math.abs(swing) * 6, 12, 0, 7);
    c.fill();
  }
  // hoodie
  lump(c, 0.15, 0.66, () => {
    c.moveTo(84, 160);
    c.quadraticCurveTo(58, 170, 60, 206);
    c.lineTo(66, 278);
    c.quadraticCurveTo(128, 292, 190, 278);
    c.lineTo(196, 206);
    c.quadraticCurveTo(198, 170, 172, 160);
    c.closePath();
  });
  c.strokeStyle = ink(0.36);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(68, 266);
  c.quadraticCurveTo(128, 280, 188, 266);
  c.stroke();
  if (!up) {
    limb(c, [[184, 190], [208, 222], [204, 246]], 34, 0.13, 0.6);
    ball(c, 212, 262, 29, 0.6 + swing * 0.1);
    c.fillStyle = ink(0.85);
    c.beginPath();
    c.ellipse(206, 238, 15, 9, 0.35, 0, 7);
    c.fill();
  }
  // his name, in the page's own lettering
  c.fillStyle = ink(1);
  c.textAlign = "center";
  c.font = `60px ${family}`;
  c.fillText(name, 128, 246, 112);
  // the hood, folded down
  lump(c, 0.2, 0.6, () => {
    c.moveTo(82, 158);
    c.quadraticCurveTo(128, 138, 174, 158);
    c.quadraticCurveTo(172, 200, 128, 206);
    c.quadraticCurveTo(84, 200, 82, 158);
  }, 6);
  if (up) {
    if (i === 5) ball(c, 128, -26, 33, 0.4);
    for (const x of [96, 160]) {
      c.fillStyle = ink(0.85);
      c.beginPath();
      c.ellipse(x, -6, 10, 16, x < 128 ? 0.5 : -0.5, 0, 7);
      c.fill();
    }
  }
  // ears, and the arms of his glasses
  for (const side of [-1, 1]) {
    lump(c, 0.62, 0.95, () => c.ellipse(128 + side * 66, 112, 13, 19, side * 0.2, 0, 7), 6);
    c.fillStyle = ink(0.02);
    c.fillRect(128 + side * 62 - 14, 98, 28, 6);
  }
  // hair: a mop with a few tufts out of place, each lock falling away from the crown
  lump(c, 0.07, 0.62, () => {
    c.moveTo(68, 122);
    c.bezierCurveTo(54, 84, 62, 40, 96, 24);
    c.lineTo(94, 14);
    c.lineTo(114, 18);
    c.bezierCurveTo(126, 10, 140, 10, 148, 15);
    c.lineTo(164, 2);
    c.lineTo(163, 19);
    c.bezierCurveTo(198, 34, 206, 82, 190, 120);
    c.lineTo(199, 131);
    c.lineTo(183, 137);
    c.lineTo(178, 153);
    c.lineTo(164, 143);
    c.lineTo(154, 160);
    c.lineTo(140, 147);
    c.lineTo(124, 163);
    c.lineTo(114, 147);
    c.lineTo(99, 157);
    c.lineTo(92, 143);
    c.lineTo(77, 150);
    c.lineTo(74, 135);
    c.lineTo(57, 132);
    c.closePath();
  }, 6);
  const lock = (angle: number, from: number, long: number, wide: number, v: number) => {
    // on a round head, so locks get shorter towards the edge
    const [x, y] = [138 + Math.cos(angle) * from * 0.92, 46 + Math.sin(angle) * from];
    const [tx, ty] = [x + Math.cos(angle) * long * 0.62, y + Math.sin(angle) * long + long * 0.2];
    const [nx, ny] = [-Math.sin(angle) * wide, Math.cos(angle) * wide];
    c.fillStyle = ink(v);
    c.beginPath();
    c.moveTo(x - nx, y - ny);
    c.quadraticCurveTo(x + (tx - x) * 0.6 - nx * 1.3, y + (ty - y) * 0.5 - ny * 1.3, tx, ty);
    c.quadraticCurveTo(x + (tx - x) * 0.4 + nx * 0.7, y + (ty - y) * 0.5 + ny * 0.7, x + nx, y + ny);
    c.fill();
  };
  for (let n = 0; n < 11; n++) lock(0.12 + n * 0.29, 50 + (n % 3) * 7, 34 + (n % 2) * 9, 4, n % 3 ? 0.17 : 0.24);
  for (let n = 0; n < 9; n++) lock(0.2 + n * 0.34, 22 + (n % 2) * 6, 27, 4, n % 2 ? 0.3 : 0.2);
  for (let n = 0; n < 7; n++) lock(-0.3 + n * 0.6, 5, 17, 3.5, n % 2 ? 0.44 : 0.3);
  c.restore();
};

export const walker = (name: string, family: string) => {
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) throw new Error("no canvas");
  [pen.canvas.width, pen.canvas.height] = [WIDE * POSES, TALL];
  for (let i = 0; i < POSES; i++) {
    pen.save();
    pen.translate(i * WIDE, ROOM);
    pose(pen, i, name, family);
    pen.restore();
  }
  return pen.canvas;
};
