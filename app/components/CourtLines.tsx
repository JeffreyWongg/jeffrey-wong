"use client";

import { useEffect, useRef } from "react";
import { FRAMES, Pickup } from "../lib/pickup";

const CELL = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => ((n + 0.5) / 16) * 255);
const LIGHT = 190;
const RIPPLE = 1.6; // seconds
const PLAYER = 3; // CSS pixels per sprite pixel

/** A dotted court behind the page, with a quiet pickup game on it. The cursor lights it up. */
export default function CourtLines() {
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
    let dots: { x: number; y: number }[] = [];
    let mouse = { x: -999, y: -999 };
    let ripple: { x: number; y: number; at: number } | null = null;
    let queued = 0;
    let frame = 0;
    let last = 0;
    let feet = 1;
    let half = 316;
    let roomy = false;

    // 0 beside the reading column, 1 out in the open
    const fade = (x: number) => Math.min(1, Math.max(0, (Math.abs(x - innerWidth / 2) - half) / 150));
    const lit = (x: number, y: number) => Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / LIGHT);

    const paint = () => {
      queued = 0;
      const style = getComputedStyle(court);
      c.clearRect(0, 0, court.width, court.height);
      c.fillStyle = style.color;
      const age = ripple ? (performance.now() - ripple.at) / 1000 : RIPPLE;
      const ring = age * 1000;
      for (const d of dots) {
        let glow = lit(d.x, d.y);
        if (ripple && age < RIPPLE) {
          const off = Math.abs(Math.hypot(d.x - ripple.x, d.y - ripple.y) - ring);
          glow = Math.max(glow, Math.max(0, 1 - off / 110) * (1 - age / RIPPLE));
        }
        c.globalAlpha = 0.2 + glow * 0.75;
        c.fillRect(d.x, d.y, 2, 2);
      }
      if (ripple && age < RIPPLE) queue();
      else ripple = null;
    };
    const queue = () => {
      queued ||= requestAnimationFrame(paint);
    };

    const players = () => {
      g.clearRect(0, 0, field.width, field.height);
      if (!roomy) return;
      const style = getComputedStyle(field);
      const ink = style.color;
      const accent = style.caretColor;
      const cheer = ripple !== null;
      const at = (x: number, y: number) => [innerWidth / 2 + x * feet, innerHeight / 2 + y * feet];
      for (const p of [...game.players].sort((a, b) => a.y - b.y)) {
        const [x, y] = at(p.x, p.y);
        const seen = fade(x);
        if (seen <= 0) continue;
        const step = Math.floor(p.stride * 2.4) % 2;
        const art = cheer ? FRAMES.cheer : p.moving ? (step ? FRAMES.runA : FRAMES.runB) : FRAMES.stand;
        const hop = cheer ? Math.abs(Math.sin(performance.now() / 130 + p.stride)) * 9 : 0;
        const left = Math.round(x - (9 * PLAYER) / 2);
        const top = Math.round(y - art.length * PLAYER - hop);
        g.globalAlpha = seen * (0.5 + lit(x, y) * 0.5);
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
      g.globalAlpha = fade(bx) * 0.95;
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
      players();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      players();
      if (roomy && !still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const layout = () => {
      const W = (court.width = field.width = innerWidth);
      const H = (court.height = field.height = innerHeight);
      half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 632) / 2;
      roomy = W / 2 - half > 200;
      const w = Math.ceil(W / CELL);
      const h = Math.ceil(H / CELL);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const p = off.getContext("2d");
      if (!p) return;
      // an NBA court is 94 by 50 feet; it always covers the window
      const s = Math.max(w / 98, h / 54);
      feet = s * CELL;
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
      dots = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (data[(y * w + x) * 4 + 3] * fade(x * CELL) > BAYER[(y & 3) * 4 + (x & 3)]) dots.push({ x: x * CELL, y: y * CELL });
      paint();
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
        queue();
      },
      opts,
    );
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolor, opts);
    const theme = new MutationObserver(recolor);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    layout();
    return () => {
      off.abort();
      theme.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <canvas ref={courtRef} aria-hidden="true" className="court" />
      <canvas ref={gameRef} aria-hidden="true" className="court" />
    </>
  );
}
