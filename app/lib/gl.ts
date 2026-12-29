import { GRID } from "./dither";

/** The same dot pattern as print() in dither.ts, for the graphics card. */
export const BAYER = `const float B[16] = float[16](${GRID.map((v) => (v / 255).toFixed(4)).join(",")});
float grid(vec2 p){ ivec2 q = ivec2(p) & 3; return B[q.y*4+q.x]; }`;

/** Throws with the reason when the browser won't take a shader. */
export const build = (gl: WebGL2RenderingContext, vert: string, frag: string) => {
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
