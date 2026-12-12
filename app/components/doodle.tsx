"use client";

import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useFrame } from "@react-three/fiber";

export const INK = "#2438b8";
export const ORANGE = "#e8892a";

// Shared by every doodle material so one useFrame drives all of them.
const shared = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uDpr: { value: 1 },
};

export function DoodleClock() {
  useFrame(({ clock, size, gl }) => {
    shared.uTime.value = clock.elapsedTime;
    shared.uRes.value.set(size.width, size.height);
    shared.uDpr.value = gl.getPixelRatio();
  });
  return null;
}

// Per-vertex hash keyed on position, so split vertices (box corners) move together
// and the mesh never cracks. Quantised time makes the line "boil" like a flipbook.
const NOISE = /* glsl */ `
  uniform float uTime;
  float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
  vec3 wob(vec3 p, float amt){
    float t = floor(uTime * 6.0);
    return (vec3(h(p*7.0+t), h(p*7.0+t+3.1), h(p*7.0+t+7.7)) - 0.5) * amt;
  }
`;

const FILL_VERT = /* glsl */ `
  ${NOISE}
  varying vec3 vN;
  void main(){
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + wob(position, 0.014), 1.0);
  }
`;

const DEPTH_FRAG = /* glsl */ `void main(){ gl_FragColor = vec4(0.0); }`;
const PAPER_FRAG = /* glsl */ `
  uniform vec3 uPaper;
  void main(){
    gl_FragColor = vec4(uPaper, 1.0);
    #include <colorspace_fragment>
  }
`;

const HATCH_FRAG = /* glsl */ `
  uniform vec3 uInk;
  uniform float uDpr;
  uniform float uSolid;
  varying vec3 vN;
  float ln(float x){ float d = min(fract(x), 1.0 - fract(x)); return 1.0 - smoothstep(0.05, 0.13, d); }
  void main(){
    float l = dot(normalize(vN), normalize(vec3(-0.5, 0.8, 0.22)));
    float g = 8.0 * uDpr;
    float a = (gl_FragCoord.x + gl_FragCoord.y) / g;
    float b = (gl_FragCoord.x - gl_FragCoord.y) / g;
    float ink = 0.0;
    if (l < 0.5) ink = ln(a);
    if (l < 0.05) ink = max(ink, ln(b));
    if (uSolid > 0.5) ink = 1.0;
    if (ink < 0.5) discard;
    gl_FragColor = vec4(uInk, 1.0);
    #include <colorspace_fragment>
  }
`;

const HULL_VERT = /* glsl */ `
  ${NOISE}
  uniform vec2 uRes;
  uniform float uThick;
  void main(){
    vec3 p = position + wob(position, 0.014);
    vec4 c = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec3 nv = normalize(normalMatrix * normal);
    vec2 dir = normalize((projectionMatrix * vec4(nv, 0.0)).xy + 1e-5);
    float wig = 0.85 + 0.3 * h(position * 3.0 + floor(uTime * 6.0));
    c.xy += dir * uThick * wig * 2.0 / uRes * c.w;
    gl_Position = c;
  }
`;
const HULL_FRAG = /* glsl */ `
  uniform vec3 uInk;
  void main(){ gl_FragColor = vec4(uInk, 1.0);
    #include <colorspace_fragment>
  }
`;

export type Shape = "box" | "sphere" | "cyl" | "cone" | "torus" | "lathe";

function make(shape: Shape, a: number[]): THREE.BufferGeometry {
  switch (shape) {
    case "box":
      return new THREE.BoxGeometry(a[0], a[1], a[2]);
    case "sphere":
      return new THREE.SphereGeometry(a[0], a[1] ?? 20, a[2] ?? 14);
    case "cyl":
      return new THREE.CylinderGeometry(a[0], a[1] ?? a[0], a[2], a[3] ?? 20);
    case "cone":
      return new THREE.ConeGeometry(a[0], a[1], a[2] ?? 20);
    case "torus":
      return new THREE.TorusGeometry(a[0], a[1], 8, 28, a[2] ?? Math.PI * 2);
    case "lathe": {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < a.length; i += 2) pts.push(new THREE.Vector2(a[i], a[i + 1]));
      return new THREE.LatheGeometry(pts, 28);
    }
  }
}

type DoodleProps = {
  shape: Shape;
  args: number[];
  color?: string;
  /** opaque paper fill, so things behind it are hidden */
  paper?: boolean;
  /** fill completely with ink (hair, eyes) */
  solid?: boolean;
  /** outline width in css px */
  thick?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  children?: ReactNode;
};

/**
 * A mesh drawn as a pen sketch: depth pre-pass (hides lines behind it), hatching that
 * follows the light, and an inverted-hull outline of constant pixel width.
 */
export function Doodle({
  shape,
  args,
  color = INK,
  solid = false,
  paper = true,
  thick = 2.2,
  position,
  rotation,
  scale,
  children,
}: DoodleProps) {
  const key = args.join(",");
  const { geo, hullGeo } = useMemo(() => {
    const geo = make(shape, args);
    return { geo, hullGeo: toCreasedNormals(geo, Math.PI) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, key]);

  const mats = useMemo(() => {
    const ink = { value: new THREE.Color(color) };
    const depth = new THREE.ShaderMaterial({
      vertexShader: FILL_VERT,
      fragmentShader: paper ? PAPER_FRAG : DEPTH_FRAG,
      uniforms: { uTime: shared.uTime, uPaper: { value: new THREE.Color("#f4efe2") } },
      colorWrite: paper,
    });
    const hatch = new THREE.ShaderMaterial({
      vertexShader: FILL_VERT,
      fragmentShader: HATCH_FRAG,
      uniforms: { uTime: shared.uTime, uDpr: shared.uDpr, uInk: ink, uSolid: { value: solid ? 1 : 0 } },
      depthWrite: false,
    });
    const hull = new THREE.ShaderMaterial({
      vertexShader: HULL_VERT,
      fragmentShader: HULL_FRAG,
      side: THREE.BackSide,
      uniforms: {
        uTime: shared.uTime,
        uRes: shared.uRes,
        uThick: { value: thick },
        uInk: ink,
      },
    });
    return { depth, hatch, hull };
  }, [color, thick, solid, paper]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} material={mats.depth} renderOrder={0} />
      <mesh geometry={geo} material={mats.hatch} renderOrder={1} />
      <mesh geometry={hullGeo} material={mats.hull} renderOrder={1} />
      {children}
    </group>
  );
}
