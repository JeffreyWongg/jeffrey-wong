import { GRID } from "./dither";

/** The same dot pattern as print() in dither.ts, for the graphics card. */
export const GRID_GL = `const float B[16] = float[16](${GRID.map((v) => (v / 255).toFixed(4)).join(",")});
float grid(ivec2 p){ return B[(p.y & 3) * 4 + (p.x & 3)]; }`;

/** Throws with the reason when the browser won't take a shader. */
export const build = (gl: WebGL2RenderingContext, vert: string, frag: string) => {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error([gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((one) => gl.getShaderInfoLog(one))].join("\n"));
  const found = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
    return found.get(name) ?? null;
  };
  return { program, at };
};
