// The arena in the fly-in: a real one in 3D, printed in the same 2px dots as every picture on the page. Units are feet,
// z is up, and centre court is 0, 0. Red channel = ink, green channel = accent, like the scenes.
import { courtScale, LINES, MARKS, STROKES, upright } from "./court";
import { PX } from "./dither";
import { build, GRID_GL } from "./gl";

type P3 = [number, number, number];
export type Ball = { x: number; y: number; r: number; spin: number };

const SEGS = 96;
const END = 150; // how high the camera stops above the court, where the lines match the page background
const TAU = Math.PI * 2;
const ROOF = 70;

export const FLIGHT = 3; // seconds
export const HIT = 1.25;
export const REVEAL = 2.62; // from here the page comes up through the court // the ball reaches centre court

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** A smooth line through [time, value] points. */
const track = (keys: [number, number][], t: number) => {
  const n = keys.length - 1;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n][0]) return keys[n][1];
  const i = keys.findIndex(([at]) => at > t) - 1;
  const slope = (j: number) => (j <= 0 || j >= n ? 0 : (keys[j + 1][1] - keys[j - 1][1]) / (keys[j + 1][0] - keys[j - 1][0]));
  const [[t0, a], [t1, b]] = [keys[i], keys[i + 1]];
  const d = t1 - t0;
  const k = (t - t0) / d;
  return a * (2 * k ** 3 - 3 * k ** 2 + 1) + slope(i) * d * (k ** 3 - 2 * k ** 2 + k) + b * (3 * k ** 2 - 2 * k ** 3) + slope(i + 1) * d * (k ** 3 - k ** 2);
};

/** A rounded rectangle: arenas aren't quite ovals. */
const oval = (rx: number, ry: number, z: number, a: number): P3 => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [Math.sign(c) * Math.abs(c) ** 0.72 * rx, Math.sign(s) * Math.abs(s) ** 0.72 * ry, z];
};

const KIND = { court: 0, ground: 1, seat: 2, wall: 3, band: 4, glass: 5, roof: 6, face: 7, side: 8 };
const LOWER: [P3, P3, number] = [[58, 36, 3], [90, 65, 24], 10]; // first row, last row, how many
const UPPER: [P3, P3, number] = [[92, 67, 31], [124, 94, 62], 11];

/** Eleven numbers a corner: place, which way it faces, where on its own surface, and what it is. */
const mesh = (name: (x: number, y: number) => boolean, wide: number, tall: number) => {
  const out: number[] = [];
  const quad = (kind: number, at: P3[], face: P3, uv: [number, number][]) => {
    for (const i of [0, 1, 2, 0, 2, 3]) out.push(...at[i], ...face, ...uv[i], kind);
  };
  const flat = (kind: number, x: number, y: number, z: number) =>
    quad(kind, [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  flat(KIND.ground, 900, 900, -0.6);
  flat(KIND.court, 60, 38, 0);
  const strip = (kind: number, a: P3, b: P3, rows = 1, inward = false) => {
    for (let i = 0; i < SEGS; i++) {
      const [p, q] = [(i / SEGS) * TAU, ((i + 1) / SEGS) * TAU];
      const m = (p + q) / 2;
      const way = inward ? -1 : 1;
      quad(kind, [oval(...a, p), oval(...a, q), oval(...b, q), oval(...b, p)], [Math.cos(m) * way, Math.sin(m) * way, 0], [[i, 0], [i + 1, 0], [i + 1, rows], [i, rows]]);
    }
  };
  strip(KIND.wall, [58, 36, 0], [58, 36, 3], 1, true);
  strip(KIND.seat, LOWER[0], LOWER[1], LOWER[2], true);
  strip(KIND.band, [90, 65, 24], [90, 65, 31], 1, true);
  strip(KIND.seat, UPPER[0], UPPER[1], UPPER[2], true);
  strip(KIND.wall, [124, 94, 62], [124, 94, ROOF], 1, true);
  strip(KIND.roof, [122, 92, ROOF], [142, 112, ROOF]);
  strip(KIND.band, [142, 112, ROOF], [142, 112, ROOF - 4]);
  strip(KIND.glass, [140, 110, ROOF - 4], [134, 104, 14], 5);
  strip(KIND.wall, [138, 108, 14], [138, 108, -0.6]);

  // the name stands on the roof over the front door, one block for every pixel of the page's own lettering
  const size = 168 / wide;
  const back = -101;
  const front = -106;
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < wide && y < tall && name(x, y);
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < wide; x++) {
      if (!on(x, y)) continue;
      const [l, r] = [(x - wide / 2) * size, (x + 1 - wide / 2) * size];
      const [b, t] = [ROOF + 2 + (tall - y - 1) * size, ROOF + 2 + (tall - y) * size];
      const uv: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
      quad(KIND.face, [[l, front, b], [r, front, b], [r, front, t], [l, front, t]], [0, -1, 0], uv);
      quad(KIND.face, [[l, back, b], [r, back, b], [r, back, t], [l, back, t]], [0, 1, 0], uv);
      if (!on(x, y - 1)) quad(KIND.side, [[l, front, t], [r, front, t], [r, back, t], [l, back, t]], [0, 0, 1], uv);
      if (!on(x, y + 1)) quad(KIND.side, [[l, front, b], [r, front, b], [r, back, b], [l, back, b]], [0, 0, -1], uv);
      if (!on(x - 1, y)) quad(KIND.side, [[l, front, b], [l, back, b], [l, back, t], [l, front, t]], [-1, 0, 0], uv);
      if (!on(x + 1, y)) quad(KIND.side, [[r, front, b], [r, back, b], [r, back, t], [r, front, t]], [1, 0, 0], uv);
    }
  return new Float32Array(out);
};

/** Everyone in the stands: where they sit, and a number that makes each one different. */
const crowd = () => {
  const out: number[] = [];
  let n = 0;
  for (const [a, b, rows] of [LOWER, UPPER])
    for (let r = 0; r < rows; r++) {
      const k = (r + 0.5) / rows;
      const [rx, ry, z] = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
      let along = 0;
      let last = oval(rx, ry, z, 0);
      for (let i = 1; i <= 1440; i++) {
        const p = oval(rx, ry, z, (i / 1440) * TAU);
        along += Math.hypot(p[0] - last[0], p[1] - last[1]);
        last = p;
        if (along < 2.7) continue;
        along = 0;
        n++;
        const aisle = ((i / 1440) * SEGS) % 8;
        if (aisle < 0.55 || aisle > 7.45 || rnd(n) < 0.07) continue;
        out.push(p[0] + rnd(n + 0.3) - 0.5, p[1] + rnd(n + 0.6) - 0.5, z, rnd(n + 0.9));
      }
    }
  return new Float32Array(out);
};

const VIEW = `uniform vec3 eye, right, up, ahead; uniform vec2 lens, mid;
vec4 see(vec3 p){ vec3 d = p - eye; float z = dot(d, ahead); return vec4(dot(d, right) * lens.x + mid.x * z, dot(d, up) * lens.y + mid.y * z, (z * 1.002 - 4.004), z); }
uniform float ring;
float lit(float feet){ return mix(.6, 1., ring > 0. ? smoothstep(0., 1., (ring - feet) / 18.) : 0.); }
float flash(float feet){ return ring > 0. ? max(0., 1. - abs(ring - feet) / 15.) : 0.; }`;

const WORLD_VERT = `${VIEW}
layout(location=0) in vec3 at; layout(location=1) in vec3 face; layout(location=2) in vec2 uv; layout(location=3) in float kind;
out vec3 where, way; out vec2 on; flat out int what;
void main(){ where = at; way = face; on = uv; what = int(kind + .5); gl_Position = see(at); }`;

const WORLD_FRAG = `${VIEW}
in vec3 where, way; in vec2 on; flat in int what; out vec4 dot_;
uniform sampler2D lines; uniform float land, time;
void main(){
  float feet = length(where.xy), l = lit(feet), f = flash(feet), side = dot(normalize(way + vec3(0, 0, .001)), normalize(vec3(-.55, -.8, .25)));
  float ink = 0., hot = 0.;
  if (what == ${KIND.court}) {
    vec4 t = texture(lines, vec2(where.x / 128. + .5, where.y / 80. + .5));
    float drawn = smoothstep(ring, ring - 3., feet) * step(.01, ring), glow = 1. - land;
    vec2 a = abs(where.xy);
    ink = (a.x < 54. && a.y < 32. ? .13 : .04) * glow * l + t.r * drawn;
    // boards, and the light they throw back
    ink += glow * .1 * exp(-feet / 26.) + glow * .035 * step(.5, fract(where.y / 4.));
    if (a.x > 28. && a.x < 47. && a.y < 8.) { hot = .5 * glow * l; ink *= t.r * drawn > .3 ? 1. : 0.; }
    if (ring > 0. && abs(ring - feet) < 1.3) hot = 1.;
  } else if (what == ${KIND.ground}) {
    // light spills out of the glass onto the plaza
    float out_ = max(0., length(where.xy / vec2(138., 108.)) - 1.);
    ink = .34 * exp(-out_ * 2.6) * (.75 + .25 * step(.5, fract(atan(where.y, where.x) * 15.28)));
    hot = .2 * exp(-out_ * 5.);
  } else if (what == ${KIND.seat}) {
    float aisle = fract(on.x / 8.); aisle = step(.94, aisle) + step(aisle, .06);
    ink = aisle > 0. ? .26 * l * step(.45, fract(on.y)) : (.02 + .07 * step(.6, fract(on.y))) * l;
    ink += f * .3;
  } else if (what == ${KIND.band}) {
    float dash = step(.16, fract(on.x * .5 + time * .5));
    hot = dash * (.9 * l + f); ink = .12;
  } else if (what == ${KIND.glass}) {
    // tall windows between fins, with floors behind them
    float pane = fract(on.x), floor_ = fract(on.y);
    float warm = fract(sin(floor(on.x) * 12.9 + floor(on.y) * 78.2) * 43758.5);
    if (pane < .2) ink = .5 + .35 * side; else if (floor_ < .14) ink = .06;
    else if (warm > .62) hot = .55 + .45 * warm; else ink = .1 + .28 * warm;
  } else if (what == ${KIND.roof}) ink = .3 + .14 * step(.5, fract(on.x * .5)) + .3 * step(on.y, .08) + f * .4;
  else if (what == ${KIND.wall}) ink = .14 + .16 * max(0., side) + f * .4;
  else if (what == ${KIND.face}) ink = 1.;
  else hot = .5 + .35 * way.z;
  dot_ = vec4(ink, hot, 0, 1);
}`;

const CROWD_VERT = `${VIEW}
layout(location=0) in vec2 corner; layout(location=1) in vec4 who; uniform float speed;
out vec2 on; flat out vec2 tone; flat out float arms;
void main(){
  float feet = length(who.xy), age = (ring - feet) / speed;
  float up_ = ring > 0. && age > 0. ? abs(sin(age * 8. + who.w * 2.5)) * exp(-age * .9) : 0.;
  arms = step(.18, up_);
  vec3 p = who.xyz + vec3(0, 0, up_ * 2.6) + right * corner.x * 1.7 + up * (corner.y + .9) * 2.1;
  float l = lit(feet), f = flash(feet), shirt = fract(who.w * 7.3);
  tone = shirt < .2 ? vec2(0, .5 + .5 * l + f) : vec2((.3 + .7 * fract(who.w * 3.7)) * l + f * .8, 0);
  on = corner; gl_Position = see(p);
}`;

const CROWD_FRAG = `in vec2 on; flat in vec2 tone; flat in float arms; out vec4 dot_;
void main(){
  float head = length((on - vec2(0, .42)) * vec2(1., 1.1));
  bool body = abs(on.x) < .62 && on.y < .02;
  bool hands = arms > 0. && abs(abs(on.x) - .78) < .2 && on.y > -.35;
  if (head > .38 && !body && !hands) discard;
  dot_ = vec4(tone * (head < .38 ? 1.15 : .85), 0, 1);
}`;

const PRINT_VERT = `void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const PRINT_FRAG = `${GRID_GL}
uniform sampler2D scene; uniform vec2 size; uniform float land, shown, half_, roomy; uniform vec3 ink, hot, ground; uniform vec4 ball;
out vec4 color;
void main(){
  ivec2 p = ivec2(int(gl_FragCoord.x), int(size.y) - 1 - int(gl_FragCoord.y));
  // the page's own ball, seams and all (ball.ts)
  vec2 q = (vec2(p) + .5 - ball.xy) / ball.z;
  if (ball.z > .5 && dot(q, q) < 1.) {
    float z = sqrt(1. - dot(q, q)), a = q.x * cos(ball.w) + q.y * sin(ball.w), b = q.y * cos(ball.w) - q.x * sin(ball.w);
    float m = a * .86 + z * .51, n = z * .86 - a * .51;
    float seam = min(min(abs(m), abs(b)), abs(length(vec2(n * .9, b)) - .62) * .9);
    float light = seam < .055 ? 0. : min(1., .26 + max(0., dot(vec3(q, z), vec3(-.5, -.62, .6))) * .95);
    color = vec4(light > grid(p) ? hot : ground, 1); return;
  }
  // it lands on the page background, which has a dot on every other spot
  bool wide = land > grid(p / 2 + 1);
  if (wide && (p.x % 2 != 0 || p.y % 2 != 0)) { color = vec4(0); return; }
  vec2 s = texelFetch(scene, ivec2(p.x, int(size.y) - 1 - p.y), 0).rg;
  float open_ = roomy > 0. ? clamp((abs(float(p.x) - size.x / 2.) - half_) / 75., 0., 1.) : .7;
  float seen = shown * mix(1., open_, land);
  if (max(s.r, s.g) * seen <= grid(wide ? p / 2 : p)) { color = vec4(0); return; }
  float alpha = mix(1., .2, land);
  color = vec4((s.g > s.r ? hot : ink) * alpha, alpha);
}`;

/** Searchlights on the roof, there until the camera is inside. */
const BEAM_VERT = `${VIEW}
uniform float time; out vec2 on;
void main(){
  float n = float(gl_InstanceID), a = n * .87 - .17, sway = sin(time * .9 + n * 2.1) * .3;
  vec2 c = vec2(float[6](0., 1., 1., 0., 1., 0.)[gl_VertexID], float[6](-1., -1., 1., -1., 1., 1.)[gl_VertexID]);
  vec3 foot = vec3(cos(a) * 130., sin(a) * 100., 70.), way = normalize(vec3(cos(a) * .55 + sway, sin(a) * .3, 1.));
  vec3 wide = normalize(cross(way, ahead));
  on = c; gl_Position = see(foot + way * c.x * 330. + wide * c.y * (3. + 30. * c.x));
}`;
const BEAM_FRAG = `in vec2 on; uniform float bright; out vec4 dot_;
void main(){ dot_ = vec4(bright * .42 * pow(1. - on.x, 1.3) * (1. - on.y * on.y), 0, 0, 1); }`;

export type Look = { ink: number[]; hot: number[]; ground: number[]; half: number; roomy: boolean };

/** Throws when the browser can't draw it; the page is then simply there. */
export const makeStadium = (canvas: HTMLCanvasElement, name: { wide: number; tall: number; on: (x: number, y: number) => boolean }) => {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error("no webgl2");
  const world = build(gl, WORLD_VERT, WORLD_FRAG);
  const people = build(gl, CROWD_VERT, CROWD_FRAG);
  const beams = build(gl, BEAM_VERT, BEAM_FRAG);
  const print = build(gl, PRINT_VERT, PRINT_FRAG);
  const fill = (data: Float32Array, sizes: number[], each = 0, first = 0) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b) * 4;
    let offset = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(first + i);
      gl.vertexAttribPointer(first + i, n, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(first + i, each);
      offset += n * 4;
    });
  };
  const solid = gl.createVertexArray();
  gl.bindVertexArray(solid);
  const corners = mesh(name.on, name.wide, name.tall);
  fill(corners, [3, 3, 2, 1]);
  const stands = gl.createVertexArray();
  gl.bindVertexArray(stands);
  fill(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), [2]);
  const seats = crowd();
  fill(seats, [4], 1, 1);
  const empty = gl.createVertexArray();

  const scene = gl.createTexture();
  const depth = gl.createRenderbuffer();
  const frame = gl.createFramebuffer();
  const lines = gl.createTexture();
  let [w, h, scale] = [0, 0, 1];

  /** The court's lines, as thick as the page background draws them at this size. */
  const paint = (thin: boolean) => {
    const pen = document.createElement("canvas").getContext("2d");
    if (!pen) return;
    [pen.canvas.width, pen.canvas.height] = [2048, 1280];
    pen.fillRect(0, 0, 2048, 1280);
    pen.setTransform(16, 0, 0, 16, 1024, 640);
    pen.lineJoin = "round";
    const draw = (paths: typeof LINES, width: number, bright: number) => {
      pen.strokeStyle = `rgb(255 0 0 / ${bright})`;
      pen.lineWidth = (width * 4) / scale;
      pen.beginPath();
      for (const points of paths) points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
      pen.stroke();
    };
    for (const [width, bright] of thin ? STROKES.slice(-1) : STROKES) draw(LINES, width, bright);
    draw(MARKS, 1.2, 0.6);
    gl.bindTexture(gl.TEXTURE_2D, lines);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };

  const size = (width: number, height: number, thin: boolean) => {
    [w, h] = [Math.ceil(width / PX), Math.ceil(height / PX)];
    [canvas.width, canvas.height] = [w, h];
    canvas.style.width = `${w * PX}px`;
    canvas.style.height = `${h * PX}px`;
    scale = courtScale(width, height);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    paint(thin);
  };

  const camera = (t: number) => {
    const tall = upright(w, h);
    const last = (scale * END) / PX; // pixels per foot, one foot away, where it ends
    const focal = last * track([[0, 0.72], [1.1, 0.58], [2, 0.6], [2.8, 1]], t);
    // far enough out to fit the building, or on a phone the name
    const start = (last * 0.72 * (tall ? 208 : 300)) / (w * (tall ? 0.94 : Math.min(0.62, (h / w) * 1.02))) + (tall ? 100 : 0);
    const far = track([[0, start], [0.35, start * 0.9], [1.05, 168], [1.55, 128], [2, 122], [2.8, END]], t);
    const pitch = track([[0, 0.4], [0.35, 0.43], [1.05, 0.8], [1.55, 0.86], [2, 1.02], [2.7, Math.PI / 2]], t);
    const turn = track([[0, tall ? -0.06 : -0.3], [1.1, 0.08], [1.9, 0.24], [2.75, 0]], t) + (tall ? (Math.PI / 2) * smooth((t - 1.75) / 0.95) : 0);
    const lift = track([[0, tall ? 62 : 52], [1.05, 26], [1.6, 20], [2, 16], [2.75, 0]], t);
    const [sp, cp, st, ct] = [Math.sin(pitch), Math.cos(pitch), Math.sin(turn), Math.cos(turn)];
    const ahead: P3 = [-st * cp, ct * cp, -sp];
    const right: P3 = [ct, st, 0];
    const up: P3 = [-st * sp, ct * sp, cp];
    const eye: P3 = [-ahead[0] * far, -ahead[1] * far, lift - ahead[2] * far];
    return { eye, right, up, ahead, focal };
  };

  /** Where something `z` feet above centre court is on screen, in CSS pixels, and how big a foot is there. */
  const above = (t: number, z: number) => {
    const { eye, right, up, ahead, focal } = camera(t);
    const d = [-eye[0], -eye[1], z - eye[2]];
    const by = (v: P3) => v[0] * d[0] + v[1] * d[1] + v[2] * d[2];
    const deep = Math.max(1, by(ahead));
    return { x: (w / 2 + (focal * by(right)) / deep) * PX, y: (h / 2 - (focal * by(up)) / deep) * PX, foot: (focal / deep) * PX, behind: by(ahead) < 4 };
  };

  const draw = (t: number, ball: Ball | null, look: Look, shown: number) => {
    const { eye, right, up, ahead, focal } = camera(t);
    const speed = 95;
    const ring = t > HIT ? (t - HIT) * speed + 0.5 : 0;
    const land = smooth((t - 2.35) / 0.6);
    const view = ({ at }: typeof world) => {
      gl.uniform3fv(at("eye"), eye);
      gl.uniform3fv(at("right"), right);
      gl.uniform3fv(at("up"), up);
      gl.uniform3fv(at("ahead"), ahead);
      gl.uniform2f(at("lens"), (2 * focal) / w, (2 * focal) / h);
      gl.uniform2f(at("mid"), 0, 0);
      gl.uniform1f(at("ring"), ring);
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(world.program);
    view(world);
    gl.uniform1f(world.at("land"), land);
    gl.uniform1f(world.at("time"), t);
    gl.bindTexture(gl.TEXTURE_2D, lines);
    gl.bindVertexArray(solid);
    gl.drawArrays(gl.TRIANGLES, 0, corners.length / 9);
    gl.useProgram(people.program);
    view(people);
    gl.uniform1f(people.at("speed"), speed);
    gl.bindVertexArray(stands);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, seats.length / 4);

    if (t < 1.3) {
      gl.useProgram(beams.program);
      view(beams);
      gl.uniform1f(beams.at("time"), t);
      gl.uniform1f(beams.at("bright"), 1 - smooth((t - 0.6) / 0.5));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(empty);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 5);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(print.program);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.uniform2f(print.at("size"), w, h);
    gl.uniform1f(print.at("land"), land);
    gl.uniform1f(print.at("shown"), shown);
    gl.uniform1f(print.at("half_"), look.half / PX);
    gl.uniform1f(print.at("roomy"), look.roomy ? 1 : 0);
    gl.uniform3fv(print.at("ink"), look.ink);
    gl.uniform3fv(print.at("hot"), look.hot);
    gl.uniform3fv(print.at("ground"), look.ground);
    gl.uniform4f(print.at("ball"), (ball?.x ?? 0) / PX, (ball?.y ?? 0) / PX, (ball?.r ?? 0) / PX, ball?.spin ?? 0);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { size, draw, above };
};
