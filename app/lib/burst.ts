// The opening. Something knocks twice behind Jeffrey's one-page resume, then the ball comes through it. The paper breaks
// into its dots, the dots hang in the air and gather into a hoop, and when the ball drops through it every one of them
// goes to its own place on the page. Nothing is drawn that the site doesn't already have: its dots, its ball, its hoop.
// The graphics card moves the dots. Where each one is depends only on the time, so nothing has to be remembered.
import { GRID, PX } from "./dither";
import { snapshot } from "./snapshot";

type Spot = { x: number; y: number; r: number; spin: number };
type Place = { x: number; y: number };

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The beats, in seconds. */
const KNOCK = 0.6;
const AGAIN = 1.05;
const BURST = 1.5;
const GATHER = 1.86;
export const SWISH = 2.95;
const RING = 0.55; // how long the wave from the rim takes to cross the window
const TRIP = 0.62; // how long a dot is on its way to the page
export const END = SWISH + RING + TRIP + 0.12;
export const SHEET = { src: "/work/resume-page.webp", shape: 1424 / 1100 };

/** A smooth line through points in time that never overshoots one of them (monotone cubic). */
function track(keys: [number, ...number[]][]) {
  const n = keys.length;
  const slope = (i: number, k: number) => (keys[i + 1][k] - keys[i][k]) / (keys[i + 1][0] - keys[i][0]);
  const tangent = (i: number, k: number) => {
    if (i === 0 || i === n - 1) return 0;
    const [a, b] = [slope(i - 1, k), slope(i, k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  return (t: number) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const long = keys[i + 1][0] - keys[i][0];
    const s = clamp((t - keys[i][0]) / long);
    const [s2, s3] = [s * s, s * s * s];
    return keys[i].slice(1).map((from, j) => {
      const k = j + 1;
      return (2 * s3 - 3 * s2 + 1) * from + (s3 - 2 * s2 + s) * long * tangent(i, k) + (3 * s2 - 2 * s3) * keys[i + 1][k] + (s3 - s2) * long * tangent(i + 1, k);
    });
  };
}

const BAYER = `const float B[16] = float[16](${GRID.map((v) => (v / 255).toFixed(4)).join(",")});
float grid(vec2 p){ ivec2 q = ivec2(p) & 3; return B[q.y*4+q.x]; }`;

const f = (v: number) => v.toFixed(4); // the graphics card wants a decimal point
const DOT_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 home; layout(location=1) in vec2 mid; layout(location=2) in vec2 goal;
layout(location=4) in vec3 paint; layout(location=5) in vec4 kind; // paper is dark here, hoop is orange here, in front of the ball, luck
uniform vec2 size, hit, rim, shake; uniform vec4 ball, net; uniform vec3 ink, hot, dark;
uniform float t, m, knock, far, open, front;
out vec3 colour; out float lum;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x*c-p.y*s, p.x*s+p.y*c); }
float ease(float k){ k = clamp(k,0.,1.); return k*k*k*(k*(k*6.-15.)+10.); }
void main(){
  float luck = kind.w, big = 1.;
  vec2 p = home;
  colour = kind.x > .5 ? dark : ink; lum = 1.;
  bool gone = false;
  if (t < ${f(BURST)}) {
    // still paper, but it gives: whatever knocks pushes it towards us
    vec2 d = home - hit;
    float r = length(d), wide = m*.2;
    float bump = knock*exp(-r*r/(wide*wide));
    p = hit + d*(1.+bump*.55) + shake;
    lum = 1. + dot(d/wide, vec2(-.55,-.8))*bump*1.25;
    big = abs(bump) > .004 ? 2. + floor(max(bump,0.)*1.2) : 1.;
  } else {
    // torn into scraps, and the scraps into dots
    float s = t - ${f(BURST)};
    float cell = m*.06;
    vec2 at = (floor(home/cell)+.5)*cell, id = floor(home/cell);
    vec2 away = at - hit;
    float r = length(away)+.001, a = h(id), b = h(id+7.3), c = h(id+3.1);
    float air = .5*(1.-exp(-s/.3)) + s*.05; // fast, then it hangs there
    float force = m*(1.75*exp(-r/(m*.4))+.2)*(.45+a*.8);
    vec2 fly = away/r*force*air + vec2(b-.5,c-.62)*m*.75*air;
    float deep = (c*1.9-.55)*air;
    float apart = smoothstep(.16, .6, s + (b-.5)*.2);
    vec2 loose = (vec2(luck, h(home))-.5)*m*.42*apart;
    vec2 q = hit + (turn(home-at, (a-.5)*11.*air)*(1.+air*.5) + at - hit + fly + loose)/max(.22, 1.-deep*.9);
    big = clamp(1./max(.22,1.-deep*.9)*1.35 + .3, 1., 5.);
    vec2 d = q - ball.xy; float near = length(d)+.001;
    q += d/near*max(0., ball.z*1.12-near)*step(t, ${f(GATHER + 0.5)});
    if (kind.x > .5) colour = hot;
    // gather into the hoop, from the bottom of the window up
    float k = ease((t - ${f(GATHER)} - luck*.22 - (1.-mid.y/size.y)*.16)/.62);
    vec2 bend = turn(q - rim, .9*sin(k*3.1416)*(1.-k)) + rim;
    p = mix(bend, mid, k); big = mix(big, 1., k);
    colour = mix(colour, kind.y > .5 ? hot : ink, step(.55, k));
    // the net gives way as the ball drops through
    if (kind.z > .5) { float down = clamp((mid.y-net.y)/net.w, 0., 1.); p.y += net.z*net.w*.42*down; p.x += (mid.x-net.x)*net.z*.3*sin(down*3.1416); }
    // and the wave from the rim sends every dot to its place on the page
    float dist = length(mid - rim), start = ${f(SWISH)} + dist/far*${f(RING)};
    float go = clamp((t - start)/${f(TRIP)}, 0., 1.);
    if (go > 0.) {
      float e = 1.-pow(1.-go, 3.);
      vec2 out_ = (mid-rim)/max(dist,1.);
      vec2 kick = mid + out_*m*.16*(.5+luck) + vec2(0.,-m*.05*luck);
      vec2 u = mix(p, kick, e), v = mix(kick, goal, e);
      p = mix(u, v, e);
      colour = mix(colour, paint, step(.18+luck*.3, go));
      big = 1. + step(.02, go)*step(go, .35)*step(.8, luck);
    }
    gone = length(goal - rim) < open && go > 0.;
  }
  if (goal.x < 0. && t > ${f(SWISH)}) gone = gone || t > ${f(SWISH)} + length(mid-rim)/far*${f(RING)} + .25*luck;
  if ((kind.z > .5) != (front > .5) && t >= ${f(GATHER + 0.6)}) gone = true;
  if (front > .5 && t < ${f(GATHER + 0.6)}) gone = true;
  p = floor(p) + .5 + (big > 1.5 ? .5 : 0.);
  gl_Position = gone ? vec4(2.,2.,2.,1.) : vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., 0., 1.);
  gl_PointSize = floor(big+.5);
}`;
const DOT_FRAG = `#version 300 es
precision highp float;
${BAYER}
in vec3 colour; in float lum; uniform vec2 size; uniform vec3 back; out vec4 o;
void main(){ vec2 p = vec2(gl_FragCoord.x, size.y-gl_FragCoord.y); o = vec4(lum < grid(p)*1.0 ? back : colour, 1.); }`;

const FLAT_VERT = `#version 300 es
layout(location=0) in vec2 at; void main(){ gl_Position = vec4(at,0.,1.); }`;
// what's behind the dots: the dark, with a hole growing in it. Then the ball
const BACK_FRAG = `#version 300 es
precision highp float;
${BAYER}
uniform vec2 size; uniform vec4 hole; uniform vec3 back, hot; out vec4 o;
void main(){
  vec2 p = floor(vec2(gl_FragCoord.x, size.y-gl_FragCoord.y));
  float d = length(p-hole.xy), edge = (d-hole.z)/hole.w;
  if (hole.z <= 0. || edge > 1.) { o = vec4(back,1.); return; }
  if (edge < 0. && edge > -1.6 && 1.+edge/1.6 > grid(p)*1.25+.25) { o = vec4(hot,1.); return; }
  o = edge > grid(p) ? vec4(back,1.) : vec4(0.);
}`;
const BALL_FRAG = `#version 300 es
precision highp float;
${BAYER}
uniform vec2 size; uniform vec4 ball; uniform vec3 hot, back; out vec4 o;
void main(){
  vec2 p = floor(vec2(gl_FragCoord.x, size.y-gl_FragCoord.y));
  vec2 q = (p+.5-ball.xy)/ball.z; float d = dot(q,q);
  if (d > 1.) { if (length(q)*ball.z > ball.z+3.) discard; o = vec4(back,1.); return; }
  // the same ball as ballShade() in ball.ts
  float z = sqrt(1.-d), c = cos(ball.w), s = sin(ball.w);
  float a = q.x*c+q.y*s, b = q.y*c-q.x*s, u = a*.86+z*.51, v = z*.86-a*.51;
  float seam = min(min(abs(u),abs(b)), abs(length(vec2(v*.9,b))-.62)*.9);
  float light = max(0., -q.x*.5-q.y*.62+z*.6), lum = seam < .055 ? 0. : min(1.,.26+light*.95);
  o = vec4(lum > grid(p) ? hot : back, 1.);
}`;

const build = (gl: WebGL2RenderingContext, vert: string, frag: string) => {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((one) => gl.getShaderInfoLog(one))].join("\n"));
  const found = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    at: (name: string) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
      return found.get(name) ?? null;
    },
  };
};

const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((v) => Number(v) / 255);

/** The hoop from the front, in a full arena: how bright each dot is, and whether it's orange or in front of the ball. */
function arena(w: number, h: number, hoop: { x: number; y: number; half: number; deep: number }) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) throw new Error("no canvas");
  const { x, y, half, deep } = hoop;
  const u = half / 10;
  // red is ink, green is orange, blue is in front of the ball
  const floor = Math.round(Math.min(h - half * 0.5, Math.max(h * 0.86, y + half * 3.2)));
  const [left, top, wide, tall] = [x - half * 2.5, y - half * 2.75, half * 5, half * 3.15];
  // two lights cross on the hoop, and the far stands glow behind the crowd
  const picture = c.createImageData(w, h);
  const reach = Math.max(w * 0.62, half * 6);
  for (let py = 0, i = 0; py < h; py++)
    for (let px = 0; px < w; px++, i += 4) {
      let v = 0;
      if (py < floor) {
        const up = clamp((floor - py) / (floor - y + half * 2.4));
        v = (1 - up) ** 1.7 * 0.95 * (1 - (Math.abs(px - x) / w) * 0.7);
        for (const side of [-1, 1]) {
          const lamp = x + side * reach;
          const down = (py + half * 0.8) / (y + half * 0.8);
          const off = Math.abs(px - mix(lamp, x, down)) / (half * (0.35 + down * 1.5));
          if (down < 1.9) v += (1 - smooth(off)) * 0.34 * (1 - down * 0.42);
        }
        // clear air round the board and the net
        const [dx, dy] = [Math.max(0, Math.abs(px - x) - wide / 2) / half, Math.max(0, top - py, py - top - tall) / half];
        const net = Math.hypot((px - x) / (half * 1.7), (py - y - deep * 0.55) / (deep * 0.95));
        v *= 0.12 + 0.88 * Math.min(smooth(Math.hypot(dx, dy) / 1.1), smooth((net - 0.7) / 0.7));
      } else if (py > floor + 3) v = (0.95 - ((py - floor) / Math.max(1, h - floor)) * 0.6) * (1 - (Math.abs(px - x) / w) * 0.8);
      picture.data[i] = clamp(v) * 255;
      picture.data[i + 3] = 255;
    }
  c.putImageData(picture, 0, 0);
  // the crowd on its feet, dark against the glow
  const head = half * 0.26;
  for (const row of [1, 0])
    for (let i = 0; i * head * 2.9 < w + head * 6; i++) {
      const luck = Math.abs(Math.sin(i * 12.9898 + row * 78.233) * 43758.5453) % 1;
      const px = i * head * 2.9 + (row ? head * 1.4 : 0) + (luck - 0.5) * head - head * 2;
      const py = floor - head * (1.7 + row * 1.9 + luck * 0.9);
      c.fillStyle = c.strokeStyle = row ? "rgb(34 0 0)" : "#000";
      c.beginPath();
      c.arc(px, py, head * 0.8, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(px, floor + head * 0.4, head * 1.35, floor - py - head * 0.35, 0, Math.PI, 0);
      c.fill();
      if (luck < 0.45) {
        // some have their arms up
        c.lineWidth = head * 0.5;
        c.lineCap = "round";
        for (const side of luck < 0.2 ? [-1, 1] : [luck < 0.33 ? 1 : -1]) {
          c.beginPath();
          c.moveTo(px + side * head * 0.9, py + head * 1.5);
          c.lineTo(px + side * head * 1.5, py - head * (1 + luck));
          c.stroke();
        }
      }
    }
  // the board
  c.fillStyle = "rgb(60 0 0)";
  c.fillRect(left, top, wide, tall);
  c.strokeStyle = "rgb(255 0 0)";
  c.lineWidth = Math.max(2, u * 1.3);
  c.strokeRect(left, top, wide, tall);
  c.strokeStyle = "rgb(0 255 0)";
  c.lineWidth = Math.max(2, u * 1.1);
  c.strokeRect(x - half * 0.95, y - half * 1.75, half * 1.9, half * 1.35);
  c.fillStyle = "rgb(0 255 0)";
  c.fillRect(x - half * 0.3, y - half * 0.24, half * 0.6, half * 0.24);
  const ring = (from: number, to: number, colour: string) => {
    c.strokeStyle = colour;
    c.lineWidth = Math.max(2, u * 1.35);
    c.beginPath();
    c.ellipse(x, y, half, half * 0.24, 0, from, to);
    c.stroke();
  };
  ring(Math.PI, Math.PI * 2, "rgb(0 255 0)");
  // the net: cords that cross, tighter towards the bottom
  const cords = 9;
  const rows = 6;
  const knot = (k: number, row: number): [number, number] => {
    const a = Math.PI * (k / cords);
    const down = row / rows;
    const size = half * (1 - 0.46 * down ** 0.8);
    return [x - Math.cos(a) * size, y + Math.sin(a) * half * 0.24 * (1 - down * 0.5) + deep * down];
  };
  c.strokeStyle = "rgb(255 0 255)";
  c.lineWidth = Math.max(1, u * 0.42);
  c.beginPath();
  for (let row = 0; row < rows; row++)
    for (let k = 0; k <= cords; k++)
      for (const side of [-0.5, 0.5]) {
        const from = k + (row % 2 ? 0.5 : 0);
        const to = from + side;
        if (from < 0 || from > cords || to < 0 || to > cords) continue;
        c.moveTo(...knot(from, row));
        c.lineTo(...knot(to, row + 1));
      }
  c.stroke();
  ring(0, Math.PI, "rgb(0 255 255)");
  return c.getImageData(0, 0, w, h).data;
}

export class Burst {
  private gl: WebGL2RenderingContext;
  private dots;
  private back;
  private sphere;
  private card: WebGLVertexArrayObject;
  private cloud: WebGLVertexArrayObject;
  private buffers: WebGLBuffer[];
  private colours: { ink: number[]; hot: number[]; dark: number[] };
  private w = 0; // in dots
  private h = 0;
  private count = 0;
  private hit: Place = { x: 0, y: 0 };
  private hoop = { x: 0, y: 0, half: 1, deep: 1 };
  private path = track([[0, 0], [1, 0]]);
  private aimed = false;
  /** Where the paper is, in CSS pixels. */
  sheet = { x: 0, y: 0, w: 0, h: 0 };

  /** Throws when the browser can't draw it. */
  constructor(
    private canvas: HTMLCanvasElement,
    private paper: HTMLImageElement,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    this.dots = build(gl, DOT_VERT, DOT_FRAG);
    this.back = build(gl, FLAT_VERT, BACK_FRAG);
    this.sphere = build(gl, FLAT_VERT, BALL_FRAG);
    const style = getComputedStyle(canvas);
    this.colours = { ink: rgb(style.color), hot: rgb(style.caretColor), dark: rgb(style.outlineColor) };
    this.card = gl.createVertexArray();
    gl.bindVertexArray(this.card);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.cloud = gl.createVertexArray();
    this.buffers = Array.from({ length: 6 }, () => gl.createBuffer());
    this.size();
  }

  /** Measures the window and puts every dot in its first two places: on the paper, and in the hoop. */
  size() {
    const { gl, canvas } = this;
    const w = (this.w = canvas.width = Math.ceil(innerWidth / PX));
    const h = (this.h = canvas.height = Math.ceil(innerHeight / PX));
    canvas.style.width = `${w * PX}px`;
    canvas.style.height = `${h * PX}px`;
    this.aimed = false;

    const wide = Math.round(Math.min(w * 0.94, (h * 0.95) / SHEET.shape));
    const tall = Math.round(wide * SHEET.shape);
    const [left, top] = [Math.round((w - wide) / 2), Math.round((h - tall) / 2)];
    this.sheet = { x: left * PX, y: top * PX, w: wide * PX, h: tall * PX };
    this.hit = { x: w / 2, y: top + tall * 0.46 };
    const m = Math.min(w, h);
    const half = Math.min(w * 0.17, h * 0.125);
    this.hoop = { x: Math.round(w / 2), y: Math.round(h * 0.45), half, deep: half * 1.55 };
    const { x, y } = this.hoop;
    // the ball: through the paper at us, up out of the way, and down through the rim. When, where, how big
    this.path = track([
      [BURST - 0.02, this.hit.x, this.hit.y, m * 0.04],
      [BURST + 0.17, this.hit.x - m * 0.02, this.hit.y - m * 0.01, m * 0.37],
      [BURST + 0.42, this.hit.x + m * 0.05, this.hit.y - m * 0.08, m * 0.34],
      [2.3, x + half * 0.7, y - half * 2.6, half * 0.86],
      [2.56, x + half * 0.2, y - half * 2.95, half * 0.74],
      [SWISH, x, y - half * 0.1, half * 0.72],
      [SWISH + 0.16, x, y + this.hoop.deep * 0.75, half * 0.7],
      [SWISH + 0.5, x, y + this.hoop.deep * 2.2, half * 0.66],
    ]);

    const small = document.createElement("canvas");
    small.width = wide;
    small.height = tall;
    const c = small.getContext("2d", { willReadFrequently: true });
    if (!c) throw new Error("no canvas");
    c.imageSmoothingQuality = "high";
    c.drawImage(this.paper, 0, 0, wide, tall);
    const page = c.getImageData(0, 0, wide, tall).data;
    const scene = arena(w, h, this.hoop);
    const lit: number[] = [];
    const over: number[] = []; // last, so they're drawn on top
    for (let i = 0, p = 0; p < w * h; p++, i += 4)
      if (Math.max(scene[i], scene[i + 1]) > GRID[((p / w) & 3) * 4 + ((p % w) & 3)]) (scene[i + 2] > 90 ? over : lit).push(p);
    const mids = lit.concat(over);
    const n = (this.count = Math.min(300_000, Math.max(wide * tall, mids.length)));
    const [home, mid, kind] = [new Float32Array(n * 2), new Float32Array(n * 2), new Uint8Array(n * 4)];
    for (let i = 0; i < n; i++) {
      const a = Math.floor((i * wide * tall) / n);
      const [ax, ay] = [a % wide, Math.floor(a / wide)];
      const b = mids[Math.floor((i * mids.length) / n)];
      home[i * 2] = left + ax + 0.5;
      home[i * 2 + 1] = top + ay + 0.5;
      mid[i * 2] = (b % w) + 0.5;
      mid[i * 2 + 1] = Math.floor(b / w) + 0.5;
      kind[i * 4] = page[a * 4] < 178 ? 255 : 0;
      kind[i * 4 + 1] = scene[b * 4 + 1] > scene[b * 4] ? 255 : 0;
      kind[i * 4 + 2] = scene[b * 4 + 2] > 90 ? 255 : 0;
      kind[i * 4 + 3] = Math.random() * 255;
    }
    gl.bindVertexArray(this.cloud);
    const put = (at: number, data: Float32Array | Uint8Array, size: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[at]);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, data instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT, data instanceof Uint8Array, 0, 0);
    };
    this.put = put;
    put(0, home, 2);
    put(1, mid, 2);
    put(2, new Float32Array(n * 2).fill(-1), 2);
    put(4, new Uint8Array(n * 3), 3);
    put(5, kind, 4);
  }
  private put: (at: number, data: Float32Array | Uint8Array, size: number) => void = () => {};

  /** Reads the page and gives every dot its last place. It happens in the quiet between the two knocks. */
  aim(ball: Spot | null) {
    if (this.aimed) return;
    this.aimed = true;
    const { w, h, count: n } = this;
    const page = snapshot([...document.querySelectorAll(".column, .tabs")], w, h);
    if (!page) return;
    const spots: number[] = [];
    const clear = ball ? { x: ball.x / PX, y: ball.y / PX, r: ball.r / PX + 3 } : null;
    for (let p = 0; p < w * h; p++) {
      if (page[p * 4 + 3] < 110) continue;
      const [x, y] = [p % w, Math.floor(p / w)];
      if (clear && Math.hypot(x - clear.x, y - clear.y) < clear.r) continue; // the ball brings itself
      spots.push(p);
    }
    if (!spots.length) return;
    const [goal, paint] = [new Float32Array(n * 2), new Uint8Array(n * 3)];
    for (let i = 0; i < n; i++) {
      const p = spots[Math.floor((i * spots.length) / n)];
      goal[i * 2] = (p % w) + 0.5;
      goal[i * 2 + 1] = Math.floor(p / w) + 0.5;
      paint.set(page.subarray(p * 4, p * 4 + 3), i * 3);
    }
    this.gl.bindVertexArray(this.cloud);
    this.put(2, goal, 2);
    this.put(4, paint, 3);
  }

  /** How far from the paper's middle the dots have taken over, in CSS pixels. */
  private seen(t: number) {
    const m = Math.min(this.w, this.h);
    const all = Math.hypot(this.sheet.w, this.sheet.h) / PX;
    if (t < KNOCK) return 0;
    if (t < AGAIN) return m * 0.24 * (1 - (1 - clamp((t - KNOCK) / 0.22)) ** 3);
    return mix(m * 0.24, all, (1 - (1 - clamp((t - AGAIN) / 0.34)) ** 2));
  }
  paperAt(t: number) {
    const shake = this.shake(t);
    return { x: this.hit.x * PX - this.sheet.x, y: this.hit.y * PX - this.sheet.y, r: this.seen(t) * PX, dx: shake.x * PX, dy: shake.y * PX };
  }
  private shake(t: number): Place {
    let [x, y] = [0, 0];
    for (const [at, size] of [[KNOCK, 2.5], [AGAIN, 5]]) {
      const s = t - at;
      if (s < 0) continue;
      x += Math.sin(s * 71) * size * Math.exp(-s * 11);
      y -= Math.cos(s * 58) * size * Math.exp(-s * 11);
    }
    return { x: Math.round(x), y: Math.round(y) };
  }
  private knock(t: number) {
    let k = 0;
    for (const [at, size] of [[KNOCK, 0.8], [AGAIN, 1.35]]) {
      const s = t - at;
      if (s > 0) k += size * Math.exp(-s * 7.5) * Math.cos(s * 17) * clamp(s / 0.035);
    }
    return k + 1.9 * clamp((t - BURST + 0.09) / 0.09) ** 2; // it's coming
  }

  /** How far the page itself shows, from the rim outwards, in CSS pixels. */
  reveal(t: number) {
    const far = this.far();
    return { x: this.hoop.x * PX, y: this.hoop.y * PX, r: Math.max(0, ((t - SWISH - TRIP - 0.06) / RING) * far) * PX };
  }
  private far() {
    return Math.max(this.hoop.y, this.h - this.hoop.y, 1) + this.w / 2;
  }

  /** One frame, `t` seconds in. `to` is where the ball on the page is. */
  draw(t: number, to: Spot | null) {
    const { gl, w, h, hoop, hit } = this;
    const { ink, hot, dark } = this.colours;
    const far = this.far();
    const m = Math.min(w, h);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // the wave from the rim opens the dark, and the court behind the page shows through
    const wave = Math.max(0, ((t - SWISH) / RING) * far);
    gl.useProgram(this.back.program);
    gl.bindVertexArray(this.card);
    gl.uniform2f(this.back.at("size"), w, h);
    gl.uniform4f(this.back.at("hole"), hoop.x, hoop.y, wave, m * 0.07);
    gl.uniform3fv(this.back.at("back"), dark);
    gl.uniform3fv(this.back.at("hot"), hot);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const [bx, by, br] = this.path(t);
    let ball = { x: bx, y: by, r: br, spin: -t * 7 };
    if (to) {
      const k = smooth((t - SWISH - 0.2) / 0.62);
      ball = { x: mix(bx, to.x / PX, k), y: mix(by, to.y / PX, k), r: mix(br, to.r / PX, k), spin: mix(ball.spin, to.spin, k) };
    }
    const s = t - SWISH + 0.03;
    const pull = s < 0 ? 0 : Math.exp(-s * 5) * Math.sin(Math.min(s * 15, 60)) * 1.15;
    const shake = this.shake(t);
    const cloud = (front: boolean) => {
      const { at, program } = this.dots;
      gl.useProgram(program);
      gl.bindVertexArray(this.cloud);
      gl.uniform2f(at("size"), w, h);
      gl.uniform2f(at("hit"), hit.x, hit.y);
      gl.uniform2f(at("rim"), hoop.x, hoop.y);
      gl.uniform2f(at("shake"), shake.x, shake.y);
      gl.uniform4f(at("ball"), ball.x, ball.y, ball.r, 0);
      gl.uniform4f(at("net"), hoop.x, hoop.y, pull, hoop.deep);
      gl.uniform3fv(at("ink"), ink);
      gl.uniform3fv(at("hot"), hot);
      gl.uniform3fv(at("dark"), dark);
      gl.uniform3fv(at("back"), dark);
      gl.uniform1f(at("t"), t);
      gl.uniform1f(at("m"), m);
      gl.uniform1f(at("knock"), this.knock(t));
      gl.uniform1f(at("far"), far);
      gl.uniform1f(at("open"), this.reveal(t).r / PX);
      gl.uniform1f(at("front"), front ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, this.count);
    };
    cloud(false);
    if (t > BURST - 0.02 && (to || t < SWISH + 0.4)) {
      const { at, program } = this.sphere;
      gl.useProgram(program);
      gl.bindVertexArray(this.card);
      gl.uniform2f(at("size"), w, h);
      gl.uniform4f(at("ball"), ball.x, ball.y, ball.r, ball.spin);
      gl.uniform3fv(at("hot"), hot);
      gl.uniform3fv(at("back"), dark);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    cloud(true);
  }
}
