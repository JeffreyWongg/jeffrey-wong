// A three-on-three game that plays itself on the court behind the page.
// Positions are in feet from centre court (94 by 50). Heights are in dots, as tall as the players are drawn (players.ts).
import { BALL, LASTS, RELEASE, type Act, type Body } from "./players";

type Spot = { x: number; y: number };
export type Player = Body & Spot & {
  team: 0 | 1;
  vx: number;
  vy: number;
  /** they've stopped, and stay put until there's somewhere worth going */
  idle: boolean;
  /** what they're looking at, which is not always where they're going */
  eye: Spot;
};

const HOOP = 41.75;
const RIM = 29; // dots off the floor
const STRIDE = 4.2; // feet for a full cycle of both legs
const ROOM = 3.5; // feet: closer than this isn't worth a step once they've stopped
const PUSH = 32; // how hard they start, stop and turn, in feet per second, per second
// spots around the hoop: [feet out from the baseline side, feet across]
const SPOTS: [number, number][] = [
  [21, 0], [17, -15], [17, 15], [6, -20], [6, 20], [9, -7], [9, 7], [25, -9], [25, 9],
];
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const person = (team: 0 | 1): Player => ({ team, x: 0, y: 0, vx: 0, vy: 0, idle: false, speed: 0, run: Math.random(), still: 0, guard: 0, act: null, ball: null, eye: { x: 0, y: 0 } });

export class Pickup {
  players: Player[] = [];
  /** Where it is while nobody has it; whoever holds it has `ball` set, and it's drawn in their hands. */
  ball = { x: 0, y: 0, z: BALL };
  /** Orange, then the other side. Every basket counts. */
  score: [number, number] = [0, 0];
  /** Seconds left to shoot. */
  clock = 24;
  /** The referee jogs along the sideline with the ball. */
  ref = { ...person(0), y: -21.5 };
  private worth = 2;
  private goals: Spot[] = [];
  private offense: 0 | 1 = 0;
  private holder = 0;
  private passes = 0;
  private wait = 2;
  private flight: { from: Spot & { z: number }; to: Spot; t: number; time: number; arc: number; target: number } | null = null;
  private loose: { fall: number } | null = null;
  /** The way in: they wait round the edge until the name has been read, then one of them keeps the ball at `to`. */
  private show: { to: Spot; waiting: boolean } | null = null;
  /** Seconds until they get another ball, after theirs went into the big picture. */
  private away = 0;
  /** The one with the ball, while the way in is waiting for it. */
  get star() {
    return this.show ? this.players[this.holder] : null;
  }
  get gone() {
    return this.away > 0;
  }

  constructor() {
    for (let i = 0; i < 6; i++) {
      this.players.push(person(i < 3 ? 0 : 1));
      this.goals.push({ x: 0, y: 0 });
    }
    this.setup();
    this.players.forEach((p, i) => Object.assign(p, i < 3 ? this.goals[i] : this.cover(i - 3)));
    this.take(0);
  }

  /** Everyone round the edge of the floor, and off the letters. Whoever has the ball waits by `to`, off the letters too. */
  lineup(to: Spot, tall: boolean) {
    this.offense = 0;
    this.passes = this.away = 0;
    this.clock = 24;
    this.setup();
    const end = tall ? -1 : 1; // on a court that stands up, the ball comes from below
    [[0, 0], [-43, -17], [-43, 17], [43, -17], [43, 1], [43, 17]].forEach(([x, y], i) => Object.assign(this.players[i], person(i < 3 ? 0 : 1), { x: x * end, y, idle: true, still: 1, eye: { x: 0, y: 0 } }));
    Object.assign(this.players[0], tall ? { x: Math.max(to.x, 28), y: to.y } : { x: to.x, y: Math.min(to.y, -19.5) });
    this.take(0);
    this.show = { to, waiting: true };
  }
  /** The name has been read, so the floor is theirs. */
  begin() {
    if (this.show) this.show.waiting = false;
  }
  /** The ball leaves for the big picture. */
  give() {
    this.players[this.holder].ball = null;
    this.show = null;
    this.away = 1.4;
  }
  /** The way in was cut short: they just play. */
  free() {
    this.show = null;
  }

  private side() {
    return this.offense === 0 ? 1 : -1;
  }
  private attackers() {
    return this.offense === 0 ? [0, 1, 2] : [3, 4, 5];
  }
  /** Between someone and the hoop. */
  private cover(i: number): Spot {
    const a = this.players[i];
    const hoop = this.side() * HOOP;
    const close = i === this.holder ? 0.2 : 0.3;
    return { x: a.x + (hoop - a.x) * close, y: a.y * (1 - close) };
  }

  /** New spots for the offense, with teammates well apart. */
  private setup() {
    const open = [...SPOTS];
    for (const i of this.attackers()) {
      const spot = pick(open);
      for (let k = open.length - 1; k >= 0; k--) if (Math.hypot(open[k][0] - spot[0], open[k][1] - spot[1]) < 11) open.splice(k, 1);
      if (!open.length) open.push(...SPOTS);
      this.goals[i] = { x: this.side() * (HOOP - spot[0]), y: spot[1] };
    }
  }

  private take(i: number) {
    this.holder = i;
    this.players[i].ball = { bounce: 0 };
    this.loose = this.flight = null;
  }
  private act(i: number, what: Act["what"]) {
    this.players[i].act = { what, t: 0 };
  }

  /** Towards a spot: they lean into it, and slow down before they get there. */
  private move(p: Player, to: Spot, top: number, dt: number, near = ROOM) {
    const d = apart(p, to);
    if (d > near) p.idle = false;
    else if (near && d < 0.8 && p.speed < 2) p.idle = true;
    const jump = p.act?.what === "shoot" || p.act?.what === "block" || p.act?.what === "pass";
    const want = jump || p.idle || d < 0.5 ? 0 : Math.min(top, d * 2.2);
    const [dx, dy] = [(d ? ((to.x - p.x) / d) * want : 0) - p.vx, (d ? ((to.y - p.y) / d) * want : 0) - p.vy];
    const change = Math.hypot(dx, dy);
    const k = change ? Math.min(1, (PUSH * dt) / change) : 0;
    p.vx += dx * k;
    p.vy += dy * k;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.speed = Math.hypot(p.vx, p.vy);
    const rest = p.speed < 0.6 ? 1 : 0;
    p.still += Math.max(-dt * 7, Math.min(dt * 5, rest - p.still));
    // slow feet take shorter steps
    p.run = (p.run + (p.speed * dt) / (STRIDE * (0.55 + 0.45 * Math.min(1, p.speed / 9)))) % 1;
    if (p.ball) p.ball.bounce = (p.ball.bounce + dt * (1.7 + p.speed * 0.06)) % 1;
    if (p.act && (p.act.t += dt) > LASTS[p.act.what]) p.act = null;
  }

  step(dt: number) {
    const side = this.side();
    const hoop = { x: side * HOOP, y: 0 };
    const has = this.players[this.holder];
    const at = has.ball ? has : this.ball;

    const ref = this.ref;
    const ahead = Math.abs(at.x * 0.85 - ref.x) > (ref.speed > 1 ? 1 : 5);
    this.move(ref, ahead ? { x: at.x * 0.85, y: -21.5 } : ref, 10, dt);
    ref.eye = at;

    if (this.show?.waiting) return this.players.forEach((p) => this.move(p, p, 0, dt));
    this.players.forEach((p, i) => {
      const attacks = p.team === this.offense;
      const man = (i + 3) % 6;
      const goal = this.show && i === this.holder ? this.show.to : attacks ? this.goals[i] : this.cover(man);
      const away = apart(p, goal);
      // a run back up the floor, or a walk to the next spot
      this.move(p, goal, away > 22 || p.speed > 12.5 ? 16 : attacks ? 9.5 : 10.5, dt, this.loose && i === this.holder ? 0 : ROOM);
      // only whoever is on the ball gets low, the rest stand and watch
      const guards = !attacks && man === this.holder && has.ball !== null && Math.abs(p.x - hoop.x) < 36;
      p.guard += Math.max(-dt * 5, Math.min(dt * 5, (guards ? 1 : 0) - p.guard));
      p.eye = p.speed > 4 && !guards ? { x: p.x + p.vx * 9, y: p.y + p.vy * 9 } : guards ? this.players[man] : p.ball ? hoop : at;
    });
    // nobody stands in anybody
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++) {
        const [a, b] = [this.players[i], this.players[j]];
        const d = apart(a, b) || 0.1;
        if (d > 4) continue;
        const k = (((4 - d) * 2.5) / d) * dt;
        const [dx, dy] = [(a.x - b.x) * k, (a.y - b.y) * k];
        // whoever is moving goes round whoever is standing
        const [ka, kb] = a.idle === b.idle ? [1, 1] : a.idle ? [0, 2] : [2, 0];
        a.x += dx * ka;
        a.y += dy * ka;
        b.x -= dx * kb;
        b.y -= dy * kb;
      }

    if (this.show) return;
    if (this.away > 0) {
      this.away -= dt;
      // the referee throws them a new one
      if (this.away <= 0) this.flight = { from: { x: ref.x, y: ref.y, z: 13 }, to: has, t: 0, time: 0.3 + apart(ref, has) / 60, arc: 5, target: this.holder };
      if (this.flight) this.ball = { x: ref.x, y: ref.y, z: 13 };
      return;
    }
    if (this.flight) return this.fly(dt);
    if (this.loose) return this.chase(dt);
    this.clock = Math.max(1, this.clock - dt);
    const act = has.act;
    if (act?.what === "shoot" || act?.what === "pass") {
      if (act.t >= RELEASE[act.what]) this.release(act.what);
      return;
    }
    this.wait -= dt;
    const settled = this.attackers().every((i) => this.players[i].speed < 2);
    if (this.wait > 0 && !(settled && this.wait > 2.5)) return;
    if (has.speed > 7) return; // they slow down first
    if (this.clock < 5 || (this.passes >= 2 && Math.random() < 0.5)) {
      this.act(this.holder, "shoot");
      has.eye = hoop;
    } else {
      this.act(this.holder, "pass");
      this.to = pick(this.attackers().filter((i) => i !== this.holder));
    }
  }
  private to = 0;

  /** The ball leaves their hands. */
  private release(what: "shoot" | "pass") {
    const p = this.players[this.holder];
    const from = { x: p.x, y: p.y, z: what === "shoot" ? 28.5 : 13.3 };
    p.ball = null;
    this.ball = { ...from };
    if (what === "shoot") {
      const to = { x: this.side() * HOOP, y: 0 };
      const far = apart(from, to);
      this.worth = far > 22 ? 3 : 2;
      this.flight = { from, to, t: 0, time: 0.6 + far / 48, arc: 10 + far * 0.7, target: -1 };
      return;
    }
    const to = this.players[this.to];
    this.flight = { from, to, t: 0, time: 0.16 + apart(p, to) / 52, arc: 1.5, target: this.to };
    this.passes++;
    // someone cuts to a new spot after every pass
    const spot = pick(SPOTS);
    const goal = { x: this.side() * (HOOP - spot[0]), y: spot[1] };
    if (this.attackers().every((i) => i === this.holder || apart(this.goals[i], goal) > 9)) this.goals[this.holder] = goal;
  }

  private fly(dt: number) {
    const f = this.flight;
    if (!f) return;
    const before = f.t;
    f.t = Math.min(1, f.t + dt / f.time);
    const u = f.t;
    const end = f.target >= 0 ? this.players[f.target] : f.to;
    Object.assign(this.ball, { x: f.from.x + (end.x - f.from.x) * u, y: f.from.y + (end.y - f.from.y) * u });
    this.ball.z = f.from.z + ((f.target >= 0 ? 13 : RIM) - f.from.z) * u + 4 * f.arc * u * (1 - u);
    const left = (1 - u) * f.time;
    if (f.target >= 0) {
      const mate = this.players[f.target];
      mate.eye = this.ball;
      if (left < 0.13 && !mate.act) this.act(f.target, "catch");
    } else if (!before) {
      // whoever is on the shooter goes up with them
      const guard = (this.holder + 3) % 6;
      if (apart(this.players[guard], this.players[this.holder]) < 12 && !this.players[guard].act) this.act(guard, "block");
    }
    if (u < 1) return;
    if (f.target >= 0) {
      this.take(f.target);
      this.wait = 1 + Math.random() * 1.4;
      return;
    }
    this.score[this.offense] += this.worth;
    this.flight = null;
    this.loose = { fall: 0 };
    // the other team takes it the other way, and the closest of them goes to get it
    this.offense = this.offense === 0 ? 1 : 0;
    this.passes = 0;
    this.clock = 24;
    this.setup();
    this.holder = this.attackers().reduce((a, b) => (apart(this.players[a], this.ball) < apart(this.players[b], this.ball) ? a : b));
    this.next = this.goals[this.holder];
  }
  private next: Spot = { x: 0, y: 0 };

  /** Through the net, a couple of bounces, and someone picks it up. */
  private chase(dt: number) {
    if (!this.loose) return;
    this.loose.fall += 190 * dt;
    this.ball.z -= this.loose.fall * dt;
    if (this.ball.z < BALL) {
      this.ball.z = BALL;
      this.loose.fall *= -0.62;
    }
    this.goals[this.holder] = { x: this.ball.x, y: this.ball.y };
    if (apart(this.players[this.holder], this.ball) > 2.2 || this.ball.z > 14) return;
    this.goals[this.holder] = this.next;
    this.take(this.holder);
    this.wait = 5;
  }
}
