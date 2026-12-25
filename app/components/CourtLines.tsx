"use client";

import { useEffect, useRef } from "react";

const CELL = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => ((n + 0.5) / 16) * 255);
const LIGHT = 190;

/** A full court in faint dots behind the page. The cursor lights it up. */
export default function CourtLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    let dots: { x: number; y: number }[] = [];
    let mouse = { x: -999, y: -999 };
    let queued = 0;

    const paint = () => {
      queued = 0;
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = getComputedStyle(canvas).color;
      for (const d of dots) {
        const glow = Math.max(0, 1 - Math.hypot(d.x - mouse.x, d.y - mouse.y) / LIGHT);
        c.globalAlpha = 0.2 + glow * 0.7;
        c.fillRect(d.x, d.y, 2, 2);
      }
    };
    const queue = () => {
      queued ||= requestAnimationFrame(paint);
    };

    const layout = () => {
      const W = (canvas.width = innerWidth);
      const H = (canvas.height = innerHeight);
      const w = Math.ceil(W / CELL);
      const h = Math.ceil(H / CELL);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const p = off.getContext("2d");
      if (!p) return;
      // an NBA court is 94 by 50 feet; it always covers the window
      const s = Math.max(w / 98, h / 54);
      const draw = (width: number, color: string) => {
        p.strokeStyle = color;
        p.lineWidth = width / s;
        p.beginPath();
        p.rect(-47, -25, 94, 50);
        p.moveTo(0, -25);
        p.lineTo(0, 25);
        p.moveTo(6, 0);
        p.arc(0, 0, 6, 0, 7);
        for (const e of [-1, 1]) {
          const hoop = e * 41.75;
          p.moveTo(e * 47, -8);
          p.lineTo(e * 28, -8);
          p.lineTo(e * 28, 8);
          p.lineTo(e * 47, 8);
          p.moveTo(e * 28 + 6, 0);
          p.arc(e * 28, 0, 6, 0, 7);
          const a = Math.asin(22 / 23.75);
          p.moveTo(e * 47, -22);
          p.lineTo(hoop - e * Math.cos(a) * 23.75, -22);
          p.arc(hoop, 0, 23.75, e > 0 ? Math.PI + a : -a, e > 0 ? Math.PI - a : a, e > 0);
          p.lineTo(e * 47, 22);
          p.moveTo(hoop + 0.75, 0);
          p.arc(hoop, 0, 0.75, 0, 7);
        }
        p.stroke();
      };
      p.setTransform(s, 0, 0, s, w / 2, h / 2);
      draw(16, "rgb(255 255 255 / 0.12)");
      draw(7, "rgb(255 255 255 / 0.16)");
      draw(1.6, "rgb(255 255 255 / 0.8)");
      const data = p.getImageData(0, 0, w, h).data;
      // the dots thin out toward the reading column
      const fade = (x: number) => Math.min(1, Math.max(0, (Math.abs(x * CELL - W / 2) - 320) / 200));
      dots = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (data[(y * w + x) * 4 + 3] * fade(x) > BAYER[(y & 3) * 4 + (x & 3)])
            dots.push({ x: x * CELL, y: y * CELL });
      paint();
    };

    const off = new AbortController();
    const opts = { signal: off.signal, passive: true };
    addEventListener("resize", layout, opts);
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        mouse = { x: e.clientX, y: e.clientY };
        queue();
      },
      opts,
    );
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", queue, opts);
    const theme = new MutationObserver(queue);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    layout();
    return () => {
      off.abort();
      theme.disconnect();
      cancelAnimationFrame(queued);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="court" />;
}
