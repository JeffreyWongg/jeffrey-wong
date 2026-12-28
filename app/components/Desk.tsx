"use client";

import { useEffect, useRef } from "react";
import { chat } from "../lib/content";
import { inks, print, PX } from "../lib/dither";
import { bulbs } from "../lib/led";

const W = 140; // the drawing, in dots
const TOP = 30; // the desk's top edge; the ball and the shot clock stand on it
const H = 66;
const BULB = 3; // CSS pixels from one bulb to the next: two lit, one of gap
const ACROSS = 88;
const DOWN = 15;
const HOLD = 3200;
const ROLL = 300;

/** The scorer's table lil jeff sits at until someone talks to him: a lit sign on the front, a ball and a shot clock on
 * top. The sign shows each message once and stays on the last, and the clock only runs while someone points at him. */
export default function Desk({ onOpen }: { onOpen: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const out = canvas?.getContext("2d");
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const box = canvas?.closest(".chat");
    if (!canvas || !out || !pen || !box) return;
    canvas.width = W * PX;
    canvas.height = H * PX;
    pen.canvas.width = W;
    pen.canvas.height = H;
    const drawing = document.createElement("canvas");
    drawing.width = W;
    drawing.height = H;
    const press = drawing.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const signs = chat.signs.map((sign) => bulbs(sign));
    let from = performance.now();
    let timer = 0;
    let clock = 24;
    let over = false;

    const block = (red: number, x: number, y: number, w: number, h: number) => {
      pen.fillStyle = `rgb(${Math.round(red * 255)} 0 0)`;
      pen.fillRect(x, y, w, h);
    };
    const draw = () => {
      if (!canvas.clientWidth) return; // put away while he's talking, or on a small window
      const t = still ? Infinity : performance.now() - from;
      const at = Math.min(Math.floor(t / HOLD), signs.length - 1);
      const turn = at > 0 ? Math.min((t - at * HOLD) / ROLL, 1) : 1;
      block(0, 0, 0, W, H);

      // the ball
      pen.save();
      pen.translate(88, TOP - 10);
      pen.fillStyle = "rgb(0 242 0)";
      pen.beginPath();
      pen.arc(0, 0, 10, 0, 7);
      pen.fill();
      pen.strokeStyle = "#000";
      pen.lineWidth = 1.5;
      for (const x of [-14, 14]) {
        pen.beginPath();
        pen.arc(x, 0, 10, 0, 7);
        pen.stroke();
      }
      block(0, -0.75, -10, 1.5, 20);
      block(0, -10, -0.75, 20, 1.5);
      pen.restore();

      // his microphone: a foam top, a bent neck and a foot
      block(1, 55, TOP - 19, 5, 6);
      block(0, 55, TOP - 19, 1, 1);
      block(0, 59, TOP - 19, 1, 1);
      block(1, 58, TOP - 13, 2, 2);
      block(1, 60, TOP - 12, 2, 10);
      block(1, 57, TOP - 2, 8, 2);

      // the shot clock, the table top, the frame round the sign, and two feet
      block(1, 107, TOP - 20, 26, 17);
      block(0, 108, TOP - 19, 24, 15);
      block(1, 117, TOP - 3, 6, 3);
      block(1, 0, TOP, W, 3);
      block(1, 2, TOP + 3, W - 4, H - TOP - 6);
      block(0, 3, TOP + 3, W - 6, H - TOP - 7);
      block(1, 8, H - 3, 10, 3);
      block(1, W - 18, H - 3, 10, 3);

      const { data } = pen.getImageData(0, 0, W, H);
      const colours = inks(canvas);
      print(press, W, H, colours, () => data);
      out.clearRect(0, 0, canvas.width, canvas.height);
      out.imageSmoothingEnabled = false;
      out.drawImage(drawing, 0, 0, W * PX, H * PX);

      // the bulbs: every one is there, and the lit ones make the letters
      out.fillStyle = `rgb(${colours.hot.join(" ")})`;
      const panel = (left: number, top: number, across: number, down: number, dim: number, lit: Set<string>) => {
        for (let y = 0; y < down; y++)
          for (let x = 0; x < across; x++) {
            const on = lit.has(`${x} ${y}`);
            if (on) {
              out.globalAlpha = 0.5; // the light spills into the gaps, which is what makes the words glow
              out.fillRect(left + x * BULB - 1, top + y * BULB - 1, BULB + 1, BULB + 1);
            }
            out.globalAlpha = on ? 1 : dim;
            out.fillRect(left + x * BULB, top + y * BULB, BULB - 1, BULB - 1);
          }
        out.globalAlpha = 1;
      };
      const words = new Set<string>();
      const say = ({ lit, wide }: ReturnType<typeof bulbs>, dy: number) => lit.forEach(([x, y]) => words.add(`${x + Math.floor((ACROSS - wide) / 2)} ${y + 4 + dy}`));
      if (turn < 1) say(signs[at - 1], -Math.round(DOWN * turn));
      say(signs[at], Math.round(DOWN * (1 - turn)));
      panel(8, (TOP + 3) * PX + 6, ACROSS, DOWN, over ? 0.24 : 0.14, words);
      const time = bulbs(String(clock).padStart(2, "0")).lit;
      panel(224, (TOP - 19) * PX + 5, 11, 7, 0, new Set(time.map(([x, y]) => `${x} ${y}`)));

      clearTimeout(timer);
      if (still || document.hidden) return;
      if (turn < 1) timer = window.setTimeout(draw, 30);
      else if (at < signs.length - 1) timer = window.setTimeout(draw, (at + 1) * HOLD - t + 5);
      else if (over) timer = window.setTimeout(() => ((clock = clock ? clock - 1 : 24), draw()), 1000);
    };
    const enter = () => {
      over = true;
      draw();
    };
    const leave = () => {
      over = false;
      clock = 24;
      draw();
    };
    const size = new ResizeObserver(() => {
      from = performance.now();
      draw();
    });
    size.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", draw);
    return () => {
      clearTimeout(timer);
      size.disconnect();
      theme.disconnect();
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", draw);
    };
  }, []);

  return (
    <button type="button" className="desk" aria-label={chat.poke} onClick={onOpen}>
      <canvas ref={ref} aria-hidden="true" />
    </button>
  );
}
