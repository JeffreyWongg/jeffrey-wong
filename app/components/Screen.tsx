"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { clipButton, type Picture } from "../lib/content";
import { GRID, inks } from "../lib/dither";
import { bulbs } from "../lib/led";

const DOT = 3; // CSS pixels: how coarse the picture is while the screen warms up
const HOLD = 180;
const CLEAR = 620;
const BULB = 2; // CSS pixels from one bulb of the caption to the next
const DOWN = 11;

/** One screen of the big board over the court: a real photo in full colour, with what it is in lit bulbs underneath.
 * When a page opens, the screen comes on in the site's dots and clears from left to right. */
export default function Screen({ picture: p }: { picture: Picture }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const img = box.current?.querySelector("img");
    const [dots, sign] = box.current?.querySelectorAll("canvas") ?? [];
    const out = dots?.getContext("2d", { willReadFrequently: true });
    const lamp = sign?.getContext("2d");
    if (!img || !out || !lamp) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const warmUp = () => {
      cancelAnimationFrame(frame);
      const w = Math.ceil(dots.clientWidth / DOT);
      const h = Math.ceil(dots.clientHeight / DOT);
      if (!w || !h || !img.naturalWidth || calm.matches) return;
      dots.width = w;
      dots.height = h;
      // the same crop as object-fit: cover
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const [fx, fy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      out.drawImage(img, (w - img.naturalWidth * scale) * fx, (h - img.naturalHeight * scale) * fy, img.naturalWidth * scale, img.naturalHeight * scale);
      const image = out.getImageData(0, 0, w, h);
      const { data } = image;
      const { ink, hot: dark } = inks(dots);
      for (let i = 0; i < w * h; i++) {
        const light = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
        const colour = light > GRID[(Math.floor(i / w) & 3) * 4 + ((i % w) & 3)] ? ink : dark;
        data.set([...colour, 255], i * 4);
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = (now - start - HOLD) / CLEAR;
        for (let i = 0; i < w * h; i++) {
          const turn = ((i % w) / w) * 0.65 + (GRID[(Math.floor(i / w) & 3) * 4 + ((i % w) & 3)] / 255) * 0.35;
          if (turn < t) data[i * 4 + 3] = 0;
        }
        out.putImageData(image, 0, 0);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    };

    const caption = () => {
      const across = Math.floor(sign.clientWidth / BULB);
      if (!across) return;
      const { lit, wide } = bulbs(p.sign);
      const left = Math.floor((across - wide) / 2);
      const on = new Set(lit.map(([x, y]) => `${x + left} ${y + 2}`));
      sign.width = across * 4; // twice as fine as the page, so each bulb has a gap
      sign.height = DOWN * 4;
      lamp.fillStyle = `rgb(${inks(sign).hot.join(" ")})`;
      for (let y = 0; y < DOWN; y++)
        for (let x = 0; x < across; x++) {
          const bright = on.has(`${x} ${y}`);
          if (bright) {
            lamp.globalAlpha = 0.55; // the light spills into the gaps
            lamp.fillRect(x * 4 - 1, y * 4 - 1, 5, 5);
          }
          lamp.globalAlpha = bright ? 1 : 0.13;
          lamp.fillRect(x * 4, y * 4, 3, 3);
        }
    };

    // the video is only fetched once someone opens its page, and stops when they leave
    const roll = (open: boolean) => {
      const video = film.current;
      if (!video) return;
      if (!open) video.pause();
      else if (!calm.matches) video.play().catch(() => {}); // the photo and the button stay if the browser says no
    };
    let open = false;

    // a photo that is already on show when the page loads stays put
    let shown = img.complete && img.clientWidth > 0;
    const size = new ResizeObserver(() => {
      caption();
      if (open !== img.clientWidth > 0) roll((open = !open));
      if (open && !shown && img.complete) warmUp();
      if (!open || img.complete) shown = open;
    });
    size.observe(img);
    const loaded = () => {
      if (!img.clientWidth || shown) return;
      shown = true;
      warmUp();
    };
    img.addEventListener("load", loaded);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      img.removeEventListener("load", loaded);
    };
  }, [p]);

  return (
    <div ref={box} className="screen">
      <div className="view">
        <Image src={p.src} alt={p.alt} width={p.size?.[0] ?? 1280} height={p.size?.[1] ?? 560} sizes="(max-width: 719px) 100vw, 640px" style={p.focus ? { objectPosition: p.focus } : undefined} />
        {p.clip ? <video ref={film} src={p.clip.src} aria-label={p.clip.alt} data-on={started ? "" : undefined} muted loop playsInline preload="none" onPlaying={() => (setStarted(true), setPlaying(true))} onPause={() => setPlaying(false)} /> : null}
        <canvas width={1} height={1} aria-hidden="true" />
        {p.clip ? (
          <button type="button" className="pause" onClick={() => (playing ? film.current?.pause() : film.current?.play())}>
            {playing ? clipButton.pause : clipButton.play}
          </button>
        ) : null}
      </div>
      <canvas className="sign" width={1} height={1} aria-hidden="true" />
    </div>
  );
}
