// The way in: the hoop picture as a wall of little tiles, one for each of its dots. When the picture changes, the tiles
// that change turn over. Plain WebGL2, no library.
import { build } from "./gl";

type V3 = [number, number, number];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A camera over the page. x and y are the window's own pixels, and z comes out of the screen towards you. */
export type View = { eye: V3; right: V3; down: V3; ahead: V3; /** how far away the page is its real size, in pixels */ far: number };
export function look(eye: V3, at: V3, far: number): View {
  const ahead = unit(add(at, eye, -1));
  const right = unit(cross([0, 1, 0], [-ahead[0], -ahead[1], -ahead[2]]));
  return { eye, right, down: cross(right, ahead), ahead, far };
}
/** The same camera for the page itself, as a CSS transform around the window's top left corner. */
export function flat({ eye, right, down, ahead, far }: View, w: number, h: number) {
  const row = (axis: V3, half: number) => [0, 1].map((i) => (half * ahead[i] + far * axis[i]) / far).concat(-(half * dot(eye, ahead) + far * dot(eye, axis)) / far);
  const [x, y] = [row(right, w / 2), row(down, h / 2)];
  const z = [ahead[0] / far, ahead[1] / far, -dot(eye, ahead) / far];
  return `matrix3d(${[x[0], y[0], 0, z[0], x[1], y[1], 0, z[1], 0, 0, 1, 0, x[2], y[2], 0, z[2]].map((n) => n.toFixed(8)).join(",")})`;
}

const TURN = 0.085; // seconds for one tile to turn over
const vert = `
uniform highp sampler2D uCells; uniform ivec2 uGrid, uFrom; uniform int uCols; uniform float uT, uFlat, uDot, uFace;
uniform vec2 uCorner, uSize; uniform vec3 uEye, uRight, uDown, uAhead; uniform float uFar;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in float aSide;
out vec3 vAt, vNormal; flat out vec4 vTile;
float rnd(ivec2 c, float k){ return fract(sin(dot(vec2(c), vec2(12.9898, 78.233)) + k) * 43758.5453); }
mat3 turnX(float a){ float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
mat3 turnY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); }
void main(){
  ivec2 cell = uFrom + ivec2(gl_InstanceID % uCols, gl_InstanceID / uCols);
  vec4 now = texelFetch(uCells, cell, 0);
  float p = clamp((uT - now.z - rnd(cell, 1.) * .045) / ${TURN.toFixed(2)}, 0., 1.);
  p = now.x == now.y ? 1. : 1. - pow(1. - p, 3.);
  float loose = (1. - uFlat) * .02;
  mat3 m = turnX(p * 3.14159265 + (rnd(cell, 2.) - .5) * 2. * loose) * turnY((rnd(cell, 3.) - .5) * 2. * loose);
  vec3 pos = aPos; pos.xy *= mix(uFace, 1.2659, uFlat); pos.z *= 1. - uFlat; // at the end the gaps close and it's the picture
  vAt = vec3(uCorner + (vec2(cell) + .5) * uDot, 0.) + m * pos * uDot;
  vNormal = m * aNormal;
  float code = aSide < .5 ? now.x : aSide > 1.5 ? now.y : -1.;
  vTile = vec4(code, rnd(cell, 4.), rnd(cell, 5.), 0.);
  vec3 q = vAt - uEye; float w = dot(q, uAhead);
  gl_Position = vec4(dot(q, uRight) * uFar * 2. / uSize.x, -dot(q, uDown) * uFar * 2. / uSize.y, (w - uFar * .02) / (uFar * 1.6) * w * 2. - w, w);
}`;
const frag = `
uniform vec3 uEye, uInk, uHot, uPane, uBall; uniform float uFlat, uScale, uShow;
in vec3 vAt, vNormal; flat in vec4 vTile; out vec4 o;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
// one soft lamp: how much falls on the tile, and its reflection in the glaze
vec3 lamp(vec3 at, vec3 to, vec2 size, vec3 tint, float glaze, vec3 n, vec3 v, float rough, vec3 base){
  at = uBall + at * uScale; to = uBall + to * uScale; size *= uScale;
  vec3 l = at - vAt; float d = length(l); l /= d;
  vec3 face = normalize(to - at), side = normalize(cross(face, vec3(0, 1, 0))), up = cross(side, face);
  float near = 200. * uScale / d; float lit = max(dot(n, l), 0.) * near * near * max(dot(-l, face), 0.);
  vec3 r = reflect(-v, n); float t = dot(at - vAt, face) / min(dot(r, face), -.001);
  vec2 hit = abs(vec2(dot(vAt + r * t - at, side), dot(vAt + r * t - at, up))) - size * .5;
  float blur = rough * t * .55; float shine = t > 0. ? (1. - smoothstep(-blur, blur, hit.x)) * (1. - smoothstep(-blur, blur, hit.y)) : 0.;
  float edge = .045 + .6 * pow(1. - max(dot(n, v), 0.), 5.);
  return tint * (base * lit + shine * edge * glaze);
}
void main(){
  vec3 n = normalize(vNormal), v = normalize(uEye - vAt);
  float code = vTile.x;
  vec3 plain = code > 1.5 ? uHot : code > .5 ? uInk : uPane;
  vec3 base = code < 0. ? lin(uPane) * .5 : lin(plain) * (code > .5 ? 1. : .8);
  float rough = .30 + vTile.y * .16;
  vec3 c = base * .03;
  c += lamp(vec3(-160, -190, 160), vec3(10, 0, 0), vec2(440, 60), vec3(1, .93, .84) * 2.9, 1.1, n, v, rough, base);
  c += lamp(vec3(220, -20, 60), vec3(20, 0, 0), vec2(50, 160), vec3(1, .5, .22) * .8, 1.2, n, v, rough, base);
  c += lamp(vec3(0, -80, 520), vec3(0), vec2(520, 280), vec3(.86, .92, 1) * 2.4, .12, n, v, rough, base);
  c = pow(c / (1. + c * .22), vec3(1. / 2.2));
  o = vec4(mix(c, code < 0. ? uPane : plain, uFlat) * uShow, uShow);
}`;
/** The dark wall the tiles hang on. */
const wall = `
uniform vec2 uCorner, uSize, uWide; uniform vec3 uEye, uRight, uDown, uAhead; uniform float uFar, uDot, uFlat;
void main(){
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec3 q = vec3(uCorner + k * uWide, -uDot * .5 * (1. - uFlat)) - uEye; float w = dot(q, uAhead);
  gl_Position = vec4(dot(q, uRight) * uFar * 2. / uSize.x, -dot(q, uDown) * uFar * 2. / uSize.y, w * .999, w);
}`;
const wallFrag = `uniform vec3 uPane; uniform float uFlat, uShow; out vec4 o; void main(){ o = vec4(uPane * mix(.25, 1., uFlat) * uShow, uShow); }`;

/** One tile: a face on each side, with its edges cut at an angle so they catch the light. */
function tile() {
  const [half, deep, cut] = [0.455, 0.085, 0.06];
  const ring = (e: number, z: number): V3[] => [[-e, -e, z], [e, -e, z], [e, e, z], [-e, e, z]];
  const rings = [ring(half - cut, deep), ring(half, deep - cut * 0.8), ring(half, cut * 0.8 - deep), ring(half - cut, -deep)];
  const out: number[] = [];
  const quad = (a: V3, b: V3, c: V3, d: V3, side: number) => {
    let n = unit(cross(add(b, a, -1), add(c, a, -1)));
    const middle = add(add(a, c), [0, 0, 0]);
    if (dot(n, middle) < 0) {
      n = [-n[0], -n[1], -n[2]];
      [b, d] = [d, b];
    }
    for (const p of [a, b, c, a, c, d]) out.push(...p, ...n, side);
  };
  const face = (r: V3[], side: number) => quad(r[0], r[1], r[2], r[3], side);
  // the faces and the sides come first: from far away they're all that's drawn
  face(rings[0], 0);
  face(rings[3], 2);
  const few = out.length / 7;
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) quad(rings[k][i], rings[k][(i + 1) % 4], rings[k + 1][(i + 1) % 4], rings[k + 1][i], k);
  return { mesh: new Float32Array(out), few, all: out.length / 7 };
}

export type Shot = { view: View; t: number; /** 0 is tiles under lamps, 1 is the flat picture */ flat: number; show: number; ball: V3; scale: number };
export type Wall = { left: number; top: number; cols: number; rows: number; dot: number };

export function makeTiles(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  const main = build(gl, vert, frag);
  const back = build(gl, wall, wallFrag);
  const { mesh, few, all } = tile();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  [3, 3, 1].forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, [0, 12, 24][i]);
  });
  const none = gl.createVertexArray();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  let at: Wall = { left: 0, top: 0, cols: 0, rows: 0, dot: 2 };
  let cells = new Float32Array(0);
  let [w, h] = [1, 1];
  let paint = { ink: [1, 1, 1], hot: [1, 0.5, 0.2], pane: [0, 0, 0] };

  return {
    size(wide: number, high: number, sharp: number) {
      [w, h] = [wide, high];
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(high * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    colours(next: typeof paint) {
      paint = next;
    },
    place(next: Wall) {
      if (next.cols !== at.cols || next.rows !== at.rows) cells = new Float32Array(next.cols * next.rows * 4).fill(-1);
      at = next;
    },
    /** A new picture. `code` says what each dot is: 0 nothing, 1 ink, 2 orange. The dots that changed start to turn. */
    picture(code: (i: number) => number, t: number) {
      for (let i = 0, k = 0; k < cells.length; i++, k += 4) {
        const next = code(i);
        const first = cells[k] < 0;
        cells[k] = first ? next : cells[k + 1];
        if (first || cells[k + 1] !== next) cells[k + 2] = t;
        cells[k + 1] = next;
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, at.cols, at.rows, 0, gl.RGBA, gl.FLOAT, cells);
    },
    draw({ view, t, flat: level, show, ball, scale }: Shot) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!at.cols) return;
      // only the tiles in the picture: where the window's corners land on the wall
      const seen = [[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => {
        const ray = add(add([...view.ahead] as V3, view.right, (x - w / 2) / view.far), view.down, (y - h / 2) / view.far);
        const k = -view.eye[2] / Math.min(ray[2], -0.05);
        return [(view.eye[0] + ray[0] * k - at.left) / at.dot, (view.eye[1] + ray[1] * k - at.top) / at.dot];
      });
      const span = (i: number, most: number) => {
        const all = seen.map((p) => p[i]);
        const from = Math.max(0, Math.floor(Math.min(...all)) - 2);
        return [from, Math.max(0, Math.min(most, Math.ceil(Math.max(...all)) + 2) - from)];
      };
      const [col, cols] = span(0, at.cols);
      const [row, rows] = span(1, at.rows);
      for (const { program, at: u } of [back, main]) {
        gl.useProgram(program);
        gl.uniform2f(u("uCorner"), at.left, at.top);
        gl.uniform2f(u("uSize"), w, h);
        gl.uniform2f(u("uWide"), at.cols * at.dot, at.rows * at.dot);
        gl.uniform3fv(u("uEye"), view.eye);
        gl.uniform3fv(u("uRight"), view.right);
        gl.uniform3fv(u("uDown"), view.down);
        gl.uniform3fv(u("uAhead"), view.ahead);
        gl.uniform1f(u("uFar"), view.far);
        gl.uniform1f(u("uDot"), at.dot);
        gl.uniform1f(u("uFlat"), level);
        gl.uniform1f(u("uShow"), show);
        gl.uniform3fv(u("uPane"), paint.pane);
        if (program === back.program) {
          gl.disable(gl.DEPTH_TEST);
          gl.disable(gl.CULL_FACE);
          gl.bindVertexArray(none);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          continue;
        }
        if (!cols || !rows) continue;
        gl.enable(gl.DEPTH_TEST);
        gl.uniform3fv(u("uInk"), paint.ink);
        gl.uniform3fv(u("uHot"), paint.hot);
        gl.uniform3fv(u("uBall"), ball);
        gl.uniform1f(u("uScale"), scale);
        gl.uniform1f(u("uT"), t);
        gl.uniform2i(u("uGrid"), at.cols, at.rows);
        gl.uniform2i(u("uFrom"), col, row);
        gl.uniform1i(u("uCols"), cols);
        gl.uniform1i(u("uCells"), 0);
        gl.bindVertexArray(vao);
        const big = (at.dot * view.far) / Math.max(1, view.eye[2]); // how many pixels wide a tile is
        gl.uniform1f(u("uFace"), big > 5 ? 1 : 1.152); // without its cut edges, a face covers their room too
        gl.drawArraysInstanced(gl.TRIANGLES, 0, big > 5 ? all : few, cols * rows);
      }
    },
  };
}
