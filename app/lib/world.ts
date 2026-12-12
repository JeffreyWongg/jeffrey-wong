import * as THREE from "three";

/** Planet radius. Big enough that a "country" reads as nearly flat. */
export const R = 64;

const LON_STEP = 60;
const LATS = [8, 24, -10, 20, -16, 12];
const Y = new THREE.Vector3(0, 1, 0);

export type Frame = {
  /** surface point */
  P: THREE.Vector3;
  /** outward normal (local +y) */
  n: THREE.Vector3;
  /** local +x (screen right when you stand at the station) */
  x: THREE.Vector3;
  /** local +z (towards the viewer) */
  z: THREE.Vector3;
  q: THREE.Quaternion;
};

function frameAt(lat: number, lon: number): Frame {
  const la = THREE.MathUtils.degToRad(lat);
  const lo = THREE.MathUtils.degToRad(lon);
  const n = new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
  const north = Y.clone().addScaledVector(n, -Y.dot(n)).normalize();
  const z = north.clone().negate();
  const x = n.clone().cross(z).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z));
  return { P: n.clone().multiplyScalar(R), n, x, z, q };
}

export const FRAMES: Frame[] = LATS.map((lat, i) => frameAt(lat, i * LON_STEP));

/** Closed lathe profile for a ground "plateau" hugging the sphere (relative to the surface point). */
export function capPoints(radius: number): number[] {
  const a = radius / R;
  const lo = R - 1.2;
  const hi = R + 0.06;
  const pts: number[] = [0, -1.2, lo * Math.sin(a), lo * Math.cos(a) - R];
  for (let i = 6; i >= 0; i--) {
    const t = (a * i) / 6;
    pts.push(hi * Math.sin(t), hi * Math.cos(t) - R);
  }
  return pts;
}

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export type Scatter = { q: THREE.Quaternion; P: THREE.Vector3; s: number };

/** Trees etc. scattered between countries (deterministic, never on top of a station). */
export function scatter(count: number, minFromStation = 0.42): Scatter[] {
  const r = rng(7);
  const out: Scatter[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 4000) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const n = new THREE.Vector3(s * Math.cos(th), u, s * Math.sin(th));
    if (FRAMES.some((f) => f.n.angleTo(n) < minFromStation)) continue;
    if (out.some((o) => o.P.angleTo(n.clone().multiplyScalar(R)) < 0.13)) continue;
    out.push({
      P: n.clone().multiplyScalar(R),
      q: new THREE.Quaternion().setFromUnitVectors(Y, n),
      s: 0.8 + r() * 0.7,
    });
  }
  return out;
}
