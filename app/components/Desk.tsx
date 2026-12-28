"use client";

import { useEffect, useRef } from "react";
import { chat } from "../lib/content";
import { inks, print } from "../lib/dither";

const W = 140; // in dots
const TOP = 30; // the desk's top edge; the ball and the shot clock stand on it
const H = 68;
const HOLD = 3200;
const ROLL = 260;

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
    canvas.width = pen.canvas.width = W;
    canvas.height = pen.canvas.height = H;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const face = getComputedStyle(document.documentElement).getPropertyValue("--font-jersey") || "monospace";
    const signs = chat.signs.map((sign) => sign.toUpperCase()); // like a real one, and small letters lose their dots
    const ink = (v: number) => `rgb(${Math.round(v * 255)} 0 0)`;
    const hot = (v: number) => `rgb(0 ${Math.round(v * 255)} 0)`;
    let from = performance.now();
    let timer = 0;
    let clock = 24;
    let over = false;

    const block = (fill: string, x: number, y: number, w: number, h: number) => {
      pen.fillStyle = fill;
      pen.fillRect(x, y, w, h);
    };
    const draw = () => {
      if (!canvas.clientWidth) return; // put away while he's talking, or on a small window
      const t = still ? Infinity : performance.now() - from;
      const at = Math.min(Math.floor(t / HOLD), signs.length - 1);
      const turn = at > 0 ? Math.min((t - at * HOLD) / ROLL, 1) : 1;
      block("#000", 0, 0, W, H);

      // the ball
      pen.save();
      pen.translate(88, TOP - 10);
      pen.fillStyle = hot(0.95);
      pen.beginPath();
      pen.arc(0, 0, 10, 0, 7);
      pen.fill();
      pen.strokeStyle = "#000";
      pen.lineWidth = 1.5;
      for (const [x, r] of [[-14, 10], [14, 10]]) {
        pen.beginPath();
        pen.arc(x, 0, r, 0, 7);
        pen.stroke();
      }
      block("#000", -0.75, -10, 1.5, 20);
      block("#000", -10, -0.75, 20, 1.5);
      pen.restore();

      // the shot clock
      block(ink(1), 106, TOP - 23, 28, 20);
      block("#000", 108, TOP - 21, 24, 16);
      block(ink(0.8), 112, TOP - 3, 16, 3);
      pen.textAlign = "center";
      pen.textBaseline = "alphabetic";
      pen.font = `20px ${face}`;
      pen.fillStyle = hot(1);
      pen.fillText(String(clock).padStart(2, "0"), 120.5, TOP - 7);

      // the table: a bright edge, the sign, and its feet
      block(ink(1), 0, TOP, W, 3);
      block(ink(0.32), 2, TOP + 3, W - 4, H - TOP - 9);
      block("#000", 5, TOP + 6, W - 10, 23);
      for (let x = 7; x < W - 6; x += 3) for (let y = TOP + 8; y < TOP + 28; y += 3) block(hot(over ? 0.2 : 0.1), x, y, 1, 1);
      block(ink(1), 6, H - 6, 8, 4);
      block(ink(1), W - 14, H - 6, 8, 4);
      block(ink(0.14), 0, H - 2, W, 2);
      pen.save();
      pen.beginPath();
      pen.rect(5, TOP + 6, W - 10, 23);
      pen.clip();
      pen.fillStyle = hot(1);
      pen.font = `20px ${face}`;
      // one letter at a time, each starting on a whole dot, or thin ones like "lil" run together
      const say = (text: string, dy: number) => {
        const wide = [...text].map((letter) => Math.max(Math.round(pen.measureText(letter).width), 4));
        const total = () => wide.reduce((sum, w) => sum + w, 0);
        if (total() + wide.length < W - 14) wide.forEach((_, i) => wide[i]++); // a little air, if there's room
        let x = Math.round((W - total()) / 2);
        block("#000", x - 3, TOP + 6, W - 2 * x + 6, 23); // no unlit bulbs between the letters
        pen.fillStyle = hot(1);
        pen.textAlign = "left";
        [...text].forEach((letter, i) => {
          pen.fillText(letter, x, Math.round(TOP + 24 + dy));
          x += wide[i];
        });
      };
      if (turn < 1) say(signs[at - 1], -24 * turn);
      say(signs[at], 24 * (1 - turn));
      pen.restore();

      const { data } = pen.getImageData(0, 0, W, H);
      // letters are lit or not, with nothing in between
      for (let i = 1; i < data.length; i += 4) if (data[i] > 70) data[i] = data[i] > 125 ? 255 : 0;
      print(out, W, H, inks(canvas), () => data);
      clearTimeout(timer);
      if (still || document.hidden) return;
      if (turn < 1) timer = window.setTimeout(draw, 40);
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
    void document.fonts.load(`20px ${face}`).then(draw);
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
