// A slow three-on-three game that plays itself on the court behind the page.
// Positions are in feet from centre court (94 by 50).
export type Player = {
  team: 0 | 1;
  x: number;
  y: number;
  face: 1 | -1;
  moving: boolean;
  stride: number;
};

const HOOP = 41.75;
// spots around the hoop: [feet out from the baseline side, feet across]
const SPOTS: [number, number][] = [
  [21, 0], [17, -15], [17, 15], [6, -20], [6, 20], [9, -7], [9, 7], [25, -9], [25, 9],
];
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export class Pickup {
  players: Player[] = [];
  ball = { x: 0, y: 0, z: 3 };
  /** Orange, then the other side. Every basket counts. */
  score: [number, number] = [0, 0];
  /** Seconds left to shoot. */
  clock = 24;
  /** The referee jogs along the sideline with the ball. */
  ref: Player = { team: 0, x: 0, y: -21.5, face: 1, moving: false, stride: 0 };
  private worth = 2;
  private goals: [number, number][] = [];
  private offense: 0 | 1 = 0;
  private holder = 0;
  private passes = 0;
  private wait = 2;
  private flight: { from: { x: number; y: number }; to: { x: number; y: number }; t: number; time: number; arc: number; target: number } | null = null;
  private drop = 0;

  constructor() {
    for (let i = 0; i < 6; i++) {
      this.players.push({ team: i < 3 ? 0 : 1, x: 0, y: 0, face: 1, moving: false, stride: Math.random() * 4 });
      this.goals.push([0, 0]);
    }
    this.setup();
    this.players.forEach((p, i) => ([p.x, p.y] = this.goals[i]));
    this.carry();
  }

  private side() {
    return this.offense === 0 ? 1 : -1;
  }
  private attackers() {
    return this.offense === 0 ? [0, 1, 2] : [3, 4, 5];
  }

  /** New spots for the offense; each defender stays between their player and the hoop. */
  private setup() {
    const side = this.side();
    const open = [...SPOTS];
    for (const i of this.attackers()) {
      const spot = pick(open);
      // keep teammates apart
      for (let k = open.length - 1; k >= 0; k--)
        if (Math.hypot(open[k][0] - spot[0], open[k][1] - spot[1]) < 11) open.splice(k, 1);
      if (!open.length) open.push(...SPOTS);
      this.goals[i] = [side * (HOOP - spot[0]), spot[1]];
    }
  }

  private carry() {
    const p = this.players[this.holder];
    this.ball.x = p.x + p.face * 1.6;
    this.ball.y = p.y + 0.1;
    this.ball.z = 1 + 2 * Math.abs(Math.cos(p.stride * 2.4));
  }

  step(dt: number) {
    const ref = this.ref;
    const gap = this.ball.x * 0.85 - ref.x;
    ref.moving = Math.abs(gap) > (ref.moving ? 1 : 5);
    ref.stride += dt * 2.6;
    if (ref.moving) {
      ref.face = gap > 0 ? 1 : -1;
      ref.x += ref.face * Math.min(Math.abs(gap), 10 * dt);
    }
    if (!this.flight && this.drop <= 0) this.clock = Math.max(1, this.clock - dt);
    const side = this.side();
    this.attackers().forEach((i) => {
      const guard = (i + 3) % 6;
      const a = this.players[i];
      this.goals[guard] = [a.x + (side * HOOP - a.x) * 0.24, a.y * 0.76];
    });
    this.players.forEach((p, i) => {
      const [gx, gy] = this.goals[i];
      const dx = gx - p.x;
      const dy = gy - p.y;
      const d = Math.hypot(dx, dy);
      p.moving = d > 0.8;
      p.stride += dt * (p.moving ? 2.6 : 1);
      if (p.moving) {
        const go = Math.min(d, (d > 25 ? 15 : 9) * dt);
        p.x += (dx / d) * go;
        p.y += (dy / d) * go;
        if (Math.abs(dx) > 1) p.face = dx > 0 ? 1 : -1;
      } else p.face = side as 1 | -1;
    });

    if (this.flight) {
      const f = this.flight;
      f.t += dt / f.time;
      const u = Math.min(1, f.t);
      const end = f.target >= 0 ? this.players[f.target] : f.to;
      this.ball.x = f.from.x + (end.x - f.from.x) * u;
      this.ball.y = f.from.y + (end.y - f.from.y) * u;
      this.ball.z = 5 + (f.target >= 0 ? 0 : 4 * u) + 4 * f.arc * u * (1 - u);
      if (u >= 1) {
        if (f.target >= 0) {
          this.holder = f.target;
          this.wait = 1 + Math.random() * 1.4;
        } else {
          this.drop = 0.7;
          this.score[this.offense] += this.worth;
        }
        this.flight = null;
      }
      return;
    }
    if (this.drop > 0) {
      this.drop -= dt;
      this.ball.z = Math.max(0.5, this.ball.z - 16 * dt);
      if (this.drop <= 0) {
        // the other team takes it the other way
        this.offense = this.offense === 0 ? 1 : 0;
        this.passes = 0;
        this.clock = 24;
        this.setup();
        this.holder = this.attackers().reduce((a, b) =>
          Math.hypot(this.players[a].x - this.ball.x, this.players[a].y - this.ball.y) <
          Math.hypot(this.players[b].x - this.ball.x, this.players[b].y - this.ball.y) ? a : b);
        this.wait = 5;
      }
      return;
    }

    this.carry();
    this.wait -= dt;
    const p = this.players[this.holder];
    const there = this.attackers().every((i) => !this.players[i].moving);
    if (this.wait > 0 && !(there && this.wait > 2.5)) return;
    const from = { x: this.ball.x, y: this.ball.y };
    if (this.clock < 5 || (this.passes >= 2 && Math.random() < 0.5)) {
      const to = { x: side * HOOP, y: 0 };
      this.worth = Math.hypot(to.x - from.x, to.y - from.y) > 22 ? 3 : 2;
      this.flight = { from, to, t: 0, time: 1.1, arc: 8, target: -1 };
    } else {
      const mates = this.attackers().filter((i) => i !== this.holder);
      const target = pick(mates);
      const to = this.players[target];
      this.flight = { from, to, t: 0, time: 0.25 + Math.hypot(to.x - p.x, to.y - p.y) / 45, arc: 1, target };
      this.passes++;
      // someone cuts to a new spot after every pass
      const spot = pick(SPOTS);
      const goal: [number, number] = [side * (HOOP - spot[0]), spot[1]];
      if (mates.concat(target).every((i) => Math.hypot(this.goals[i][0] - goal[0], this.goals[i][1] - goal[1]) > 9)) this.goals[this.holder] = goal;
    }
  }
}

// h = head, arms and legs; j = jersey
const HEAD = ["...hhh...", "...hhh...", "...hhh...", "....h....", "..jjjjj.."];
/** The same players when the floor is still small. */
export const SMALL = {
  stand: ["..h..", "..h..", ".jjj.", "hjjjh", "..j..", ".h.h.", ".h.h."],
  runA: ["..h..", "..h..", ".jjjh", "hjjj.", "..j..", ".h.h.", "h...h"],
  runB: ["..h..", "..h..", "hjjj.", ".jjjh", "..j..", "..hh.", "..h.."],
};
export const FRAMES = {
  stand: [...HEAD, ".h.jjj.h.", ".h.jjj.h.", "...jjj...", "...jjj...", "...h.h...", "...h.h...", "...h.h...", "..hh.hh.."],
  runA: [...HEAD, ".h.jjj.hh", "hh.jjj...", "...jjj...", "...jjj...", "..hh.hh..", ".hh...h..", ".h....hh.", "hh......."],
  runB: [...HEAD, "hh.jjj.h.", "...jjj.hh", "...jjj...", "...jjj...", "...hhh...", "....hh...", "...hh....", "....hh..."],
  cheer: [".h.hhh.h.", ".h.hhh.h.", ".h.hhh.h.", "..h.h.h..", "...jjj...", "...jjj...", "...jjj...", "...jjj...", "...jjj...", "...h.h...", "..h...h..", "..h...h..", ".hh...hh."],
};
