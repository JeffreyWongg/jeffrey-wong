// The one basketball. The page's art draws it, and the way in starts as one.

/** How bright the ball is at x, y, where 1 is its edge: 0 to 255, or -1 outside it. The seams are 0. */
export function ballShade(x: number, y: number, spin: number) {
  const d = x * x + y * y;
  if (d > 1) return -1;
  const z = Math.sqrt(1 - d);
  // roll, then tilt so the seams read as 3D
  const a = x * Math.cos(spin) + y * Math.sin(spin);
  const b = y * Math.cos(spin) - x * Math.sin(spin);
  const p = a * 0.86 + z * 0.51;
  const q = z * 0.86 - a * 0.51;
  const seam = Math.min(Math.abs(p), Math.abs(b), Math.abs(Math.hypot(q * 0.9, b) - 0.62) * 0.9);
  const light = Math.max(0, -x * 0.5 - y * 0.62 + z * 0.6);
  return seam < 0.055 ? 0 : 255 * Math.min(1, 0.26 + light * 0.95);
}

/** Where the ball on the page is right now, in CSS pixels, or null while the art shows something else. */
export const pageBall: { now: { x: number; y: number; r: number; spin: number } | null } = { now: null };

/** The hoop picture's drawing before it's printed, shared with the way in. Stage.tsx keeps it up to date. */
export const reel: { grey: { w: number; h: number; data: Uint8ClampedArray } | null } = { grey: null };
