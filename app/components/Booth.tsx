"use client";

import { useEffect, useRef } from "react";
import { chat } from "../lib/content";
import { inks, print, PX } from "../lib/dither";
import { bulbs } from "../lib/led";
import type { Mood } from "./MiniJeff";

const W = 140; // the picture, in dots
const DESK = 31; // how tall the desk's front is
const BULB = 3; // CSS pixels from one bulb to the next: two lit, one of gap
const ACROSS = 88;
const DOWN = 15;
const HOLD = 3200; // ms per message on the sign
const ROLL = 300;
const FRAMES = 30; // in each strip in public/jeff
const LOOP = 5000;
const FRAME = 1000 / 12;

const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** His colours as shades: black hair and hoodie with a little light in them, clean skin, and a mouth that still shows. */
const shade = (l: number) => (l < 0.4 ? Math.max(0, (l - 0.12) / 0.5) : Math.min(1, Math.max(0, (l - 0.5) / 0.2)));

/**
 * lil jeff's broadcast booth, on open court beside the big picture. It's a second camera in the same arena: the same
 * lights and crowd, printed in the same dots, with him in close-up behind a desk with a lit sign.
 */
export default function Booth({ mood, talking }: { mood: Mood; talking: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const now = useRef({ mood, talking });
  useEffect(() => {
    now.current = { mood, talking };
  }, [mood, talking]);

  useEffect(() => {
    const canvas = ref.current;
    const out = canvas?.getContext("2d");
    const make = () => document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const [pen, press, room, him] = [make(), make(), make(), make()];
    const box = canvas?.closest(".chat");
    if (!canvas || !out || !box) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const signs = chat.signs.map((sign) => bulbs(sign));
    const strips = new Map<Mood, HTMLImageElement>();
    const strip = (name: Mood) => {
      let image = strips.get(name);
      if (!image) {
        image = new Image();
        image.src = `/jeff/${name}.webp`;
        image.onload = () => draw();
        strips.set(name, image);
      }
      return image.complete && image.naturalWidth ? image : null;
    };
    const from = performance.now();
    let shown: HTMLImageElement | null = null;
    let H = 0;
    let top = 0; // where the desk starts
    let tall = 0; // how tall he is, feet and all; the desk hides his lower half
    let frame = 0;
    let last = 0;
    let seen = true;
    let over = 0; // when someone started pointing at him

    const block = (c: CanvasRenderingContext2D, red: number, x: number, y: number, w: number, h: number) => {
      c.fillStyle = `rgb(${Math.round(red * 255)} 0 0)`;
      c.fillRect(x, y, w, h);
    };

    /** The arena behind him: lamps, a glow over the far stands, and the crowd dark against it. Nothing in it moves. */
    const build = () => {
      for (let y = 0; y < top; y++)
        for (let x = 0; x < W; x++) block(room, (y / top) ** 1.5 * 0.85 * (1 - (Math.abs(x / W - 0.4) * 1.3) ** 2), x, y, 1, 1);
      for (let i = 0; i < 3; i++) block(room, 1, Math.round((W * (i + 0.5)) / 3) - 4, 3, 8, 2);
      const r = Math.max(5, top * 0.075);
      for (let x = r, n = 0; x < W + r; x += r * 3.1, n++) {
        const px = x + (noise(n + 9) - 0.5) * r;
        const py = top - r * 2.2 - noise(n * 3 + 2) * r;
        room.fillStyle = "#000";
        room.beginPath();
        room.arc(px, py, r, 0, 7);
        room.ellipse(px, top + 2, r * 1.6, top + 2 - py - r * 0.9, 0, 0, 7);
        room.fill();
      }
    };

    const jeff = (t: number) => {
      shown = strip(now.current.mood) ?? shown;
      if (!shown || !tall) return;
      const pass = (t / LOOP) % 2;
      const at = still.matches ? 0 : Math.min(FRAMES - 1, Math.floor((pass < 1 ? pass : 2 - pass) * FRAMES));
      const cell = shown.naturalHeight;
      him.clearRect(0, 0, tall, tall);
      him.drawImage(shown, at * cell, 0, cell, cell, 0, 0, tall, tall);
      const img = him.getImageData(0, 0, tall, tall);
      const d = img.data;
      const solid = Uint8Array.from({ length: tall * tall }, (_, i) => (d[i * 4 + 3] > 110 ? 1 : 0));
      for (let i = 0; i < solid.length; i++) {
        const k = i * 4;
        if (!solid[i]) {
          // a dark edge keeps him clear of the lights behind him
          const x = i % tall;
          const edge = (x > 0 && solid[i - 1]) || (x < tall - 1 && solid[i + 1]) || solid[i - tall] || solid[i + tall];
          d[k] = d[k + 1] = d[k + 2] = 0;
          d[k + 3] = edge ? 255 : 0;
          continue;
        }
        const [r, g, b] = [d[k], d[k + 1], d[k + 2]];
        const orange = r > 150 && r - b > 110; // the ball and the star
        d[k] = orange ? 0 : Math.round(shade((0.3 * r + 0.59 * g + 0.11 * b) / 255) * 255);
        d[k + 1] = orange ? 242 : 0;
        d[k + 2] = 0;
        d[k + 3] = 255;
      }
      him.putImageData(img, 0, 0);
      const bob = now.current.talking && !still.matches && Math.floor(t / 180) % 2 ? 1 : 0;
      pen.drawImage(him.canvas, Math.round(48 - tall / 2), Math.round(top - tall * 0.76) - bob);
    };

    const draw = () => {
      if (!H || !canvas.clientWidth) return; // a small window has him in the corner instead
      const t = performance.now() - from;
      const sign = still.matches ? Infinity : t;
      const at = Math.min(Math.floor(sign / HOLD), signs.length - 1);
      const turn = at > 0 ? Math.min((sign - at * HOLD) / ROLL, 1) : 1;
      block(pen, 0, 0, 0, W, H);
      pen.drawImage(room.canvas, 0, 0);
      jeff(t);

      // the ball he keeps on the desk
      pen.save();
      pen.translate(100, top - 9);
      pen.fillStyle = "#000";
      pen.beginPath();
      pen.arc(0, 0, 11, 0, 7);
      pen.fill();
      pen.fillStyle = "rgb(0 242 0)";
      pen.beginPath();
      pen.arc(0, 0, 9, 0, 7);
      pen.fill();
      pen.clip();
      pen.strokeStyle = "#000";
      pen.lineWidth = 1.5;
      for (const x of [-13, 13]) {
        pen.beginPath();
        pen.arc(x, 0, 9.5, 0, 7);
        pen.stroke();
      }
      block(pen, 0, -0.75, -9, 1.5, 18);
      block(pen, 0, -9, -0.75, 18, 1.5);
      pen.restore();

      // the shot clock, and the desk from one side of the picture to the other
      block(pen, 0, 111, top - 21, 28, 21);
      block(pen, 1, 112, top - 20, 26, 17);
      block(pen, 0, 113, top - 19, 24, 15);
      block(pen, 1, 122, top - 3, 6, 3);
      block(pen, 0, 0, top - 1, W, H);
      block(pen, 1, 0, top, W, 3);
      block(pen, 0.45, 0, H - 3, W, 1);

      // his microphone, in front of him: a foam top, a bent neck and a foot
      block(pen, 0, 73, top - 21, 9, 21);
      block(pen, 1, 74, top - 20, 6, 7);
      block(pen, 0, 74, top - 20, 1, 1);
      block(pen, 0, 79, top - 20, 1, 1);
      block(pen, 1, 77, top - 13, 2, 2);
      block(pen, 1, 79, top - 12, 2, 10);
      block(pen, 1, 75, top - 2, 9, 2);

      const { data } = pen.getImageData(0, 0, W, H);
      const colours = inks(canvas);
      print(press, W, H, colours, () => data);
      out.clearRect(0, 0, canvas.width, canvas.height);
      out.imageSmoothingEnabled = false;
      out.drawImage(press.canvas, 0, 0, W * PX, H * PX);

      // the bulbs: every one is there, and the lit ones make the letters
      out.fillStyle = `rgb(${colours.hot.join(" ")})`;
      const panel = (left: number, y0: number, across: number, down: number, dim: number, lit: Set<string>) => {
        for (let y = 0; y < down; y++)
          for (let x = 0; x < across; x++) {
            const on = lit.has(`${x} ${y}`);
            if (on) {
              out.globalAlpha = 0.5; // the light spills into the gaps, which is what makes the words glow
              out.fillRect(left + x * BULB - 1, y0 + y * BULB - 1, BULB + 1, BULB + 1);
            }
            out.globalAlpha = on ? 1 : dim;
            out.fillRect(left + x * BULB, y0 + y * BULB, BULB - 1, BULB - 1);
          }
        out.globalAlpha = 1;
      };
      const words = new Set<string>();
      const say = ({ lit, wide }: ReturnType<typeof bulbs>, dy: number) => lit.forEach(([x, y]) => words.add(`${x + Math.floor((ACROSS - wide) / 2)} ${y + 4 + dy}`));
      if (turn < 1) say(signs[at - 1], -Math.round(DOWN * turn));
      say(signs[at], Math.round(DOWN * (1 - turn)));
      panel(8, top * PX + 9, ACROSS, DOWN, over ? 0.24 : 0.14, words);
      const clock = 24 - (over ? Math.floor((performance.now() - over) / 1000) % 25 : 0); // it only runs while someone points at him
      panel(234, (top - 19) * PX + 5, 11, 7, 0, new Set(bulbs(String(clock).padStart(2, "0")).lit.map(([x, y]) => `${x} ${y}`)));
    };

    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      if (ms - last < FRAME) return;
      last = ms;
      draw();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      draw();
      if (seen && !still.matches && !document.hidden && canvas.clientWidth) frame = requestAnimationFrame(tick);
    };
    const layout = () => {
      H = Math.floor(canvas.clientHeight / PX);
      if (H && canvas.clientWidth) {
        canvas.width = W * PX;
        canvas.height = H * PX;
        for (const c of [pen, press, room]) {
          c.canvas.width = W;
          c.canvas.height = H;
        }
        top = H - DESK;
        tall = Math.min(150, Math.round((top - 1) / 0.74));
        him.canvas.width = him.canvas.height = tall;
        him.imageSmoothingQuality = "high";
        build();
      }
      run();
    };
    const enter = () => {
      over = performance.now();
      draw();
    };
    const leave = () => {
      over = 0;
      draw();
    };
    const size = new ResizeObserver(layout);
    size.observe(canvas);
    const eye = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    eye.observe(canvas);
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={ref} className="booth" aria-hidden="true" />;
}
