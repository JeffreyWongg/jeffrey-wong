"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { floor } from "../lib/content";
import { BAYER, CELL, courtScale, isRoomy, LINES, shows, STROKES, upright } from "../lib/court";
import { letter, type Dot } from "../lib/floor";
import { FRAMES, Pickup } from "../lib/pickup";

const LIGHT = 190;
const RIPPLE = 1.6; // seconds
const PLAYER = 3; // CSS pixels per sprite pixel

type Paint = Dot & { hot?: boolean; bold?: boolean };
type Decal = { slug: string; x: number; y: number; w: number; h: number };

/**
 * A dotted court behind the page, with a quiet pickup game on it. The cursor lights it up. The floor is painted like a
 * real one: names on the baselines, projects as the sponsors, and the score of the game being played.
 */
export default function CourtLines() {
  const router = useRouter();
  const courtRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const court = courtRef.current;
    const field = gameRef.current;
    const c = court?.getContext("2d");
    const g = field?.getContext("2d");
    if (!court || !field || !c || !g) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const game = new Pickup();
    let dots: Paint[] = [];
    let lines: Paint[] = [];
    let decals: Decal[] = [];
    let over: Decal | null = null;
    let tall = false; // the court stands on its end
    let score = "";
    const hops = new Map<number, number>(); // players someone clicked, and when
    let mouse = { x: -999, y: -999 };
    let ripple: { x: number; y: number; at: number } | null = null;
    let queued = 0;
    let frame = 0;
    let last = 0;
    let feet = 1;
    let half = 316;
    let roomy = false;

    const fade = (x: number) => shows(x, innerWidth, half);
    const lit = (x: number, y: number) => Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / LIGHT);

    const paint = () => {
      queued = 0;
      const style = getComputedStyle(court);
      c.clearRect(0, 0, court.width, court.height);
      const ink = style.color; // read once: there are thousands of dots
      const age = ripple ? (performance.now() - ripple.at) / 1000 : RIPPLE;
      const ring = age * 1000;
      const hot = style.caretColor;
      for (const d of dots) {
        const aimed = over && d.bold && d.x >= over.x - 4 && d.x <= over.x + over.w && d.y >= over.y - 4 && d.y <= over.y + over.h;
        let glow = lit(d.x, d.y);
        if (ripple && age < RIPPLE) {
          const off = Math.abs(Math.hypot(d.x - ripple.x, d.y - ripple.y) - ring);
          glow = Math.max(glow, Math.max(0, 1 - off / 110) * (1 - age / RIPPLE));
        }
        c.fillStyle = d.hot || aimed ? hot : ink;
        c.globalAlpha = aimed ? 1 : Math.min(1, (d.bold ? 0.42 : 0.2) + glow * 0.75);
        c.fillRect(d.x, d.y, d.bold ? 3 : 2, d.bold ? 3 : 2);
      }
      if (ripple && age < RIPPLE) queue();
      else ripple = null;
    };
    const queue = () => {
      queued ||= requestAnimationFrame(paint);
    };

    const players = () => {
      g.clearRect(0, 0, field.width, field.height);
      const style = getComputedStyle(field);
      const ink = style.color;
      const accent = style.caretColor;
      const cheer = ripple !== null;
      const at = (x: number, y: number) => spot(tall ? -y : x, tall ? x : y);
      for (const p of [...game.players].sort((a, b) => at(a.x, a.y)[1] - at(b.x, b.y)[1])) {
        const [x, y] = at(p.x, p.y);
        const seen = fade(x);
        if (seen <= 0) continue;
        const step = Math.floor(p.stride * 2.4) % 2;
        const hopped = performance.now() - (hops.get(game.players.indexOf(p)) ?? -9999);
        const happy = cheer || hopped < 900;
        const art = happy ? FRAMES.cheer : p.moving ? (step ? FRAMES.runA : FRAMES.runB) : FRAMES.stand;
        const hop = happy ? Math.abs(Math.sin(performance.now() / 130 + p.stride)) * 9 : 0;
        const left = Math.round(x - (9 * PLAYER) / 2);
        const top = Math.round(y - art.length * PLAYER - hop);
        g.globalAlpha = roomy ? seen * (0.5 + lit(x, y) * 0.5) : 0.2;
        art.forEach((row, j) => {
          for (let i = 0; i < 9; i++) {
            const pixel = row[p.face > 0 ? i : 8 - i];
            if (pixel === ".") continue;
            g.fillStyle = pixel === "j" && p.team === 0 ? accent : ink;
            // away jerseys are hollow, so the teams read apart in one colour
            if (pixel === "j" && p.team === 1 && (i + j) % 2) continue;
            g.fillRect(left + i * PLAYER, top + j * PLAYER, PLAYER, PLAYER);
          }
        });
      }
      const [bx, by] = at(game.ball.x, game.ball.y);
      g.globalAlpha = roomy ? fade(bx) * 0.95 : 0.4;
      g.fillStyle = accent;
      const y = Math.round(by - 4 - game.ball.z * 6);
      const x = Math.round(bx);
      g.fillRect(x - 3, y - 6, 6, 12);
      g.fillRect(x - 6, y - 3, 12, 6);
      g.fillRect(x - 5, y - 5, 10, 10);
    };

    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      if (ms - last < 45) return;
      game.step(Math.min(0.1, (ms - last) / 1000));
      last = ms;
      if (score !== game.score.join()) repaint();
      players();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      players();
      if (!still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };

    /** A point on the floor, from feet to CSS pixels. */
    const spot = (x: number, y: number) => [court.width / 2 + x * feet, court.height / 2 + y * feet];

    /** The words around the edge. They sit on the same grid of dots as the lines. */
    const words = () => {
      const out: Paint[] = [];
      decals = [];
      const W = court.width;
      const H = court.height;
      const snap = (v: number) => Math.round(v / CELL) * CELL;
      const put = (text: string, x: number, y: number, { hot = false, turn = 0, scale = 1 } = {}) => {
        const word = letter(text, scale);
        const [left, top] = [snap(x), snap(y)];
        for (const [i, j] of word.cells) {
          // turn 1 reads downwards, -1 reads upwards
          const [a, b] = turn === 1 ? [word.h - 1 - j, i] : turn === -1 ? [j, word.w - 1 - i] : [i, j];
          out.push({ x: left + a * CELL, y: top + b * CELL, hot, bold: true });
        }
        return { w: word.w * CELL, h: word.h * CELL };
      };
      const size = (text: string, scale = 1) => {
        const word = letter(text, scale);
        return { w: word.w * CELL, h: word.h * CELL };
      };
      const [x0, y0] = spot(-47, -25);
      const [x1, y1] = spot(47, 25);
      if (tall || !roomy) return out; // the words would run into the page
      // the baselines, as big as the gap beside the court allows
      floor.ends.forEach((text, i) => {
        const room = i ? W - x1 : x0;
        const scale = room > 84 && size(text, 2).w < (y1 - y0) * 0.9 ? 2 : 1;
        const box = size(text, scale);
        if (box.h + 12 > room) return;
        put(text, i ? x1 + (room - box.h) / 2 : (room - box.h) / 2, i ? y0 + 24 : (H - box.w) / 2, { hot: true, turn: i ? 1 : -1, scale }); // mini Jeffrey stands at the other end of this one
      });
      // sponsors along the top, on either side of the page
      const line = size("X").h;
      const edge = W / 2 - half - 28;
      if (y0 < line + 16) return out;
      const top = (y0 - line) / 2;
      const names = [...floor.sponsors];
      let left = x0;
      let right = x1;
      for (let i = 0; names.length; i++) {
        const next = names[0];
        const box = size(next.text);
        const x = i % 2 ? right - box.w : left;
        if (i % 2 ? x < W - edge : x + box.w > edge) {
          if (i % 2 || names.length < 2) break;
          continue;
        }
        put(next.text, x, top);
        decals.push({ slug: next.slug, x: snap(x), y: snap(top), ...box });
        if (i % 2) right = x - 40;
        else left = x + box.w + 40;
        names.shift();
      }
      // the scorer's table
      let x = x0;
      const full = floor.teams.map((team, i) => `${team} ${game.score[i]}`);
      const fits = x0 + full.reduce((sum, text) => sum + size(text).w + 32, -32) <= edge;
      floor.teams.forEach((team, i) => {
        const text = fits ? full[i] : `${team[0]} ${game.score[i]}`; // both teams or neither: short names when it's tight
        const box = size(text);
        put(text, x, y1 + (H - y1 - line) / 2, { hot: !i });
        x += box.w + 32;
      });
      return out;
    };
    const repaint = () => {
      score = game.score.join();
      dots = [...lines, ...words()];
      queue();
    };

    const layout = () => {
      const W = (court.width = field.width = court.offsetWidth);
      const H = (court.height = field.height = court.offsetHeight);
      tall = upright(W, H);
      half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 632) / 2;
      roomy = isRoomy(W, half);
      const w = Math.ceil(W / CELL);
      const h = Math.ceil(H / CELL);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const p = off.getContext("2d");
      if (!p) return;
      const s = courtScale(w, h);
      feet = s * CELL;
      p.setTransform(s, 0, 0, s, w / 2, h / 2);
      if (tall) p.rotate(Math.PI / 2);
      p.lineJoin = "round";
      // behind words the lines are thin and clean; in the open they glow
      for (const [width, bright] of roomy ? STROKES : STROKES.slice(-1)) {
        p.strokeStyle = `rgb(255 255 255 / ${bright})`;
        p.lineWidth = width / s;
        p.beginPath();
        for (const points of LINES) points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
        p.stroke();
      }
      const data = p.getImageData(0, 0, w, h).data;
      lines = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (data[(y * w + x) * 4 + 3] * fade(x * CELL) > BAYER[(y & 3) * 4 + (x & 3)]) lines.push({ x: x * CELL, y: y * CELL });
      // the paint in front of each hoop
      const [deep, wide] = tall ? [8, 19] : [19, 8];
      for (const end of [-1, 1]) {
        const [kx, ky] = tall ? spot(0, end * 37.5) : spot(end * 37.5, 0);
        const reach = [(tall ? deep : deep / 2) * feet, (tall ? wide / 2 : wide) * feet];
        for (let y = Math.ceil((ky - reach[1]) / 8) * 8 + 4; y < ky + reach[1]; y += 8)
          for (let x = Math.ceil((kx - reach[0]) / 8) * 8 + 4 * ((y >> 3) & 1); x < kx + reach[0]; x += 8) if (fade(x) > 0.4) lines.push({ x, y, hot: true });
      }
      repaint();
      run();
    };

    const off = new AbortController();
    const opts = { signal: off.signal, passive: true };
    const recolor = () => {
      queue();
      players();
    };
    addEventListener("resize", layout, opts);
    document.addEventListener("visibilitychange", run, opts);
    still.addEventListener("change", run, opts);
    addEventListener(
      "swish",
      (e) => {
        if (still.matches || !(e instanceof CustomEvent)) return;
        ripple = { x: e.detail.x, y: e.detail.y, at: performance.now() };
        queue();
      },
      opts,
    );
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        mouse = { x: e.clientX, y: e.clientY };
        over = bare(e.target) ? hit(mouse.x, mouse.y) : null;
        document.body.style.cursor = over ? "pointer" : "";
        queue();
      },
      opts,
    );
    // the floor can be clicked where nothing is in front of it
    const bare = (target: EventTarget | null) => target instanceof Element && target.matches("html, body, .column, main");
    const hit = (x: number, y: number) => decals.find((d) => x > d.x - 8 && x < d.x + d.w + 8 && y > d.y - 10 && y < d.y + d.h + 10) ?? null;
    document.addEventListener(
      "click",
      (e) => {
        if (!bare(e.target)) return;
        const sponsor = hit(e.clientX, e.clientY);
        if (sponsor) {
          const here = document.getElementById(sponsor.slug);
          if (here?.classList.contains("panel") && !here.classList.contains("solo")) location.hash = sponsor.slug;
          else router.push(`/work/${sponsor.slug}`);
          return;
        }
        if (still.matches) return;
        // a player hops if you click on them, and the floor answers either way
        game.players.forEach((p, i) => {
          const [x, y] = spot(tall ? -p.y : p.x, tall ? p.x : p.y);
          if (Math.abs(x - e.clientX) < 24 && e.clientY < y + 10 && e.clientY > y - 50) hops.set(i, performance.now());
        });
        ripple = { x: e.clientX, y: e.clientY, at: performance.now() };
        queue();
      },
      opts,
    );
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolor, opts);
    const theme = new MutationObserver(recolor);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    layout();
    return () => {
      document.body.style.cursor = "";
      off.abort();
      theme.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(frame);
    };
  }, [router]);

  return (
    <>
      <canvas ref={courtRef} aria-hidden="true" className="court" />
      <canvas ref={gameRef} aria-hidden="true" className="court" />
    </>
  );
}
