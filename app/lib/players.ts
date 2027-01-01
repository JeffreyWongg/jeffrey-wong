// How a player is drawn: a small body with joints, posed for what they're doing, then turned into whole dots.
// Distances are in dots at full size. x is the way they face, y is up, and 0, 0 is the floor under them.
type At = [number, number];
/** `t` is how long they've been at it, in seconds. */
export type Act = { what: "shoot" | "pass" | "catch" | "block" | "cheer"; t: number };
export type Body = {
  /** feet per second */
  speed: number;
  /** where they are in their stride, 1 is a full cycle of both legs */
  run: number;
  /** 1 once they've stopped: up straight, facing forward, arms down */
  still: number;
  /** 1 is low, with their arms out, between someone and the hoop */
  guard: number;
  act: Act | null;
  /** the ball is in their hands, or bouncing under one: where it is in its bounce, 0 is in the hand */
  ball: { bounce: number } | null;
};
export type Pose = { hips: At; chest: At; feet: [At, At]; hands: [At, At]; ball: At | null; stand: number; low: number };

/** When the ball leaves, in seconds into it. */
export const RELEASE = { shoot: 0.46, pass: 0.12 };
export const LASTS: Record<Act["what"], number> = { shoot: 0.95, pass: 0.36, catch: 0.3, block: 0.8, cheer: 0.9 };
/** The middle of the ball when it rests on the floor. */
export const BALL = 2.4;

const TAU = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: At, b: At, k: number): At => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const arc = (v: number) => (v <= 0 || v >= 1 ? 0 : 4 * v * (1 - v));

export function pose({ speed, run, still, guard, act, ball }: Body): Pose {
  const go = clamp(speed / 8) * (1 - still);
  const crouch = guard * (1 - clamp((speed - 7) / 5));
  // whatever they do with the ball, they do side on
  const busy = act && act.what !== "cheer" ? Math.min(ease(act.t / 0.12), ease((LASTS[act.what] - act.t) / 0.16)) : 0;
  const low = crouch * (1 - busy);
  const stand = still * (1 - crouch) * (1 - busy);
  const legs = [run * TAU, run * TAU + Math.PI];
  // on the floor a foot goes back at the speed they're moving, then swings through
  const feet = legs.map((a, i): At => {
    const wide = (i ? -1 : 1) * mix(mix(1.5, 2.5, stand), 4.6, low);
    const reach = mix(Math.cos(a) * 4.8 * go, wide + Math.cos(a) * 1.2 * go, low);
    return [mix(wide, reach, Math.max(low, clamp(go * 1.6))), Math.max(0, -Math.sin(a)) * mix(3.6, 1.1, low) * go];
  }) as [At, At];
  let lift = 0.9 * go * (1 - low) * Math.abs(Math.cos(legs[0]));
  let dip = low * 1.7 + go * 0.3;
  let lean = go * 1.5 * (1 - low) * (1 - stand);
  const shoulder = () => 15.1 - dip + lift;
  const swing = (i: number): At => {
    const a = -Math.cos(legs[i]);
    const running: At = [0.9 + a * 3.6, shoulder() - 3.7 + Math.max(0, a) * 1.6];
    const resting = blend([i ? -1.3 : 1.5, shoulder() - 5.9], [i ? -4 : 4, shoulder() - 7.4], stand);
    const guarding: At = [i ? -7 : 7, shoulder() - 1.6];
    return blend(blend(resting, running, clamp(go * 1.5)), guarding, low);
  };
  let hands: [At, At] = [swing(0), swing(1)];
  let held: At | null = null;
  if (ball) {
    const top = 8.6;
    const y = BALL + (top - BALL) * Math.abs(Math.cos(ball.bounce * Math.PI));
    held = [4.4 + go + stand * 1.4, y];
    hands[0] = [3.9 + go + stand * 1.4, Math.max(y + 2.3, top + 0.6)]; // the hand follows it down a little, then waits for it
    dip += 0.6 * (1 - stand);
  }
  if (act) {
    const { what, t } = act;
    const back = ease((LASTS[what] - t) / 0.16); // and then whatever they were doing before
    if (what === "shoot") {
      const load = ease(t / 0.24);
      const rise = ease((t - 0.24) / 0.2);
      lift += 6.5 * arc((t - 0.26) / 0.56);
      dip += 1.9 * (load - rise) + 1.3 * arc((t - 0.8) / 0.15);
      lean = mix(0.8, -0.2, rise);
      const at = blend(blend([3.4, 9], [2.8, 13], load), [1.6, 21], rise);
      const y = at[1] + lift;
      if (t < RELEASE.shoot) held = [at[0], y + 1.6];
      hands = [blend(hands[0], [at[0] + 0.6 + 1.8 * ease((t - RELEASE.shoot) / 0.1), y], Math.min(load, back)), blend(hands[1], [at[0] - 1.1, y - 0.6], Math.min(load, back))];
    } else if (what === "pass") {
      const push = ease((t - 0.05) / 0.09);
      const at: At = [mix(2.2, 6.2, push), shoulder() - 1.8];
      if (t < RELEASE.pass) held = [at[0] + 1.4, at[1]];
      lean += push * 0.9 * back;
      hands = [blend(hands[0], at, back), blend(hands[1], [at[0] - 0.5, at[1] - 0.9], back)];
    } else if (what === "catch") {
      const k = Math.min(ease(t / 0.1), back);
      hands = [blend(hands[0], [5, shoulder() - 1.4], k), blend(hands[1], [4.6, shoulder() - 2.6], k)];
    } else {
      const up = Math.min(ease(t / 0.14), back);
      lift += what === "block" ? 5.5 * arc((t - 0.12) / 0.52) : 3.2 * arc((t % 0.45) / 0.4);
      dip *= 1 - up;
      hands = [blend(hands[0], [what === "block" ? 2.8 : 3.4, shoulder() + 6.4], up), blend(hands[1], [what === "block" ? -0.4 : -3, shoulder() + 6], up)];
    }
  }
  const hips: At = [lean * -0.25, 9.3 - dip + lift];
  // off the floor the legs come along, a little bent
  const air = Math.max(0, lift - 0.9);
  if (air) feet.forEach((f, i) => ([f[0], f[1]] = [f[0] * 0.7 - i * 0.6, f[1] + air * (i ? 1 : 0.82)]));
  return { hips, chest: [lean, hips[1] + 6], feet, hands, ball: held, stand, low };
}

/** The joint between two bones of the same length. `way` is the side it bends to, and 0 is straight. */
function joint(a: At, b: At, bone: number, way: number): [At, At] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = Math.hypot(dx, dy) || 0.01;
  const far = Math.min(d, bone * 1.98);
  const end: At = [a[0] + (dx / d) * far, a[1] + (dy / d) * far];
  const out = Math.sqrt(Math.max(0, bone * bone - (far / 2) ** 2)) * way;
  return [[(a[0] + end[0]) / 2 - (dy / d) * out, (a[1] + end[1]) / 2 + (dx / d) * out], end];
}

/** s: skin, j: jersey and shorts */
export type Ink = "s" | "j";
type Part = { a: At; b: At; r: number; ink: Ink; limb: number; gap?: number };
export type Row = [x: number, y: number, wide: number, ink: Ink];

const from = (p: Part, x: number, y: number) => {
  const [dx, dy] = [p.b[0] - p.a[0], p.b[1] - p.a[1]];
  const k = clamp(((x - p.a[0]) * dx + (y - p.a[1]) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(x - p.a[0] - dx * k, y - p.a[1] - dy * k);
};

/**
 * The dots of a pose, in runs, measured from the floor under them: x to the right, y down. `turn` goes from 1, facing
 * right, to -1, and through 0 when they turn round. `size` is 1 on the page. Every part keeps a thin gap to the ones
 * behind it, so arms and legs stay readable in one colour.
 */
export function dots({ hips, chest, feet, hands, ball, stand, low }: Pose, facing: number, size = 1): Row[] {
  const front = Math.max(stand, low); // seen from the front, so they're as wide as they are, whichever way they turn
  const turn = (facing < 0 ? -1 : 1) * Math.max(Math.abs(facing), front);
  const flip = ([x, y]: At): At => [x * turn, y];
  const limb = (a: At, b: At, bone: number, way: number) => joint(a, b, bone, way).map(flip) as [At, At];
  const leg = (i: 0 | 1): Part[] => {
    const out = i ? -1 : 1;
    const root: At = [hips[0] + out * mix(1.5 * stand, 1.7, low), hips[1]];
    const [knee, foot] = limb(root, feet[i], 4.9, mix(1 - stand, out * 0.7, low));
    const hip = flip(root);
    const toe = turn * mix(1.5, out * 0.9, front);
    const own = { limb: i, gap: 0.6 };
    return [
      { a: [foot[0], foot[1] + 0.6], b: [foot[0] + toe, foot[1] + 0.6], r: 0.75, ink: "s", ...own },
      { a: hip, b: [mix(hip[0], knee[0], 0.55), mix(hip[1], knee[1], 0.55)], r: mix(1.6, 1.35, front), ink: "j", ...own },
      { a: knee, b: [foot[0], foot[1] + 0.6], r: 0.9, ink: "s", ...own },
      { a: hip, b: knee, r: 1, ink: "s", ...own },
    ];
  };
  const arm = (i: 0 | 1): Part[] => {
    const out = i ? -1 : 1;
    const root: At = [chest[0] + mix(i ? -0.6 : 0.2, out * 2.7, front), chest[1] - mix(0.2, 0.6, front)];
    const way = mix(mix(-1, out * (ball && !i ? 0.7 : 0.25), stand), -out, low); // elbows back, then out, then down
    const [elbow, hand] = limb(root, hands[i], 3.9, way);
    const own = { r: 0.9, ink: "s" as const, limb: 2 + i, gap: 0.6 };
    return [{ a: elbow, b: hand, ...own }, { a: flip(root), b: elbow, ...own }];
  };
  const [hx, hy] = flip([chest[0] + 0.6 * (1 - front), chest[1] + 3.5]);
  const head: At = size > 0.7 ? [Math.round(hx), Math.round(hy)] : [hx, hy]; // on whole dots, so it keeps its shape
  const parts: Part[] = [
    ...arm(0),
    { a: head, b: [head[0], head[1] + 0.3], r: 2.3, ink: "s", limb: 4 },
    { a: flip(chest), b: head, r: 0.8, ink: "s", limb: 4 },
    { a: flip([chest[0], chest[1] - 0.6]), b: flip([hips[0], hips[1] + mix(0.6, 1.4, front)]), r: 2.15, ink: "j", limb: 4 },
    { a: flip([chest[0] - 1.1 * front, chest[1] - 0.2]), b: flip([chest[0] + 1.1 * front, chest[1] - 0.2]), r: 1.6, ink: "j", limb: 4 },
    ...leg(0),
    ...leg(1),
    ...arm(1),
  ];
  const rows: Row[] = [];
  const [W, H] = [Math.ceil(10 * size), Math.ceil(32 * size)];
  for (let j = 0; j < H; j++) {
    let open: Row | null = null;
    for (let i = -W; i < W; i++) {
      const [x, y] = [(i + 0.5) / size, (j + 0.5) / size];
      let ink: Ink | null = null;
      let near = -1; // just outside this one, so only the rest of the same arm or leg may show here
      for (const p of parts) {
        const d = from(p, x, y);
        if (d < p.r) {
          if (near < 0 || near === p.limb) ink = p.ink;
          break;
        }
        if (near < 0 && p.gap && size > 0.7 && d < p.r + p.gap) near = p.limb;
      }
      if (open && open[3] === ink) open[2]++;
      else {
        open = ink ? [i, -j - 1, 1, ink] : null;
        if (open) rows.push(open);
      }
    }
  }
  return rows;
}
