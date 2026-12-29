"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { clipButton, type Picture } from "../lib/content";

const PAD = 36; // px: how far past the corners the light has to go to cover the picture

/** A real photo, printed in the page's own two inks so it belongs to the page. The cursor is a light: inside its dotted
 * ring the photo shows its real colours, and a click or tap lights the whole thing. The inks are plain colour layers over
 * the picture (globals.css, .inks), so a video gets them too and nothing is downloaded twice. */
export default function Photo({ picture: p }: { picture: Picture }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [full, setFull] = useState(false);

  // the video is only fetched once someone opens its page, and stops when they leave
  useEffect(() => {
    const video = film.current;
    if (!video || !box.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let open = false;
    const size = new ResizeObserver(([entry]) => {
      if (open === entry.contentRect.width > 0) return;
      open = !open;
      if (!open) video.pause();
      else if (!calm.matches) video.play().catch(() => {}); // the photo and the button stay if the browser says no
    });
    size.observe(box.current);
    return () => size.disconnect();
  }, []);

  /** Moves the light to the pointer, and says how big it has to be to reach every corner from there. */
  const shine = (e: React.PointerEvent | React.MouseEvent) => {
    const view = box.current;
    if (!view) return;
    const { left, top, width, height } = view.getBoundingClientRect();
    const [x, y] = [e.clientX - left, e.clientY - top];
    view.style.setProperty("--x", `${Math.round(x)}px`);
    view.style.setProperty("--y", `${Math.round(y)}px`);
    view.style.setProperty("--all", `${Math.round(Math.hypot(Math.max(x, width - x), Math.max(y, height - y))) + PAD}px`);
  };

  return (
    <figure className="photo">
      <div
        ref={box}
        className="view"
        data-full={full ? "" : undefined}
        data-negative={p.negative ? "" : undefined}
        onPointerEnter={shine}
        onPointerMove={(e) => full || shine(e)}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest("button")) return;
          shine(e);
          setFull(!full);
        }}
      >
        <Image src={p.src} alt={p.alt} width={p.size?.[0] ?? 1280} height={p.size?.[1] ?? 560} sizes="(max-width: 899px) 100vw, 640px" style={p.focus ? { objectPosition: p.focus } : undefined} />
        {p.clip ? <video ref={film} src={p.clip.src} aria-label={p.clip.alt} data-on={started ? "" : undefined} muted loop playsInline preload="none" onPlaying={() => (setStarted(true), setPlaying(true))} onPause={() => setPlaying(false)} /> : null}
        <span className="inks" aria-hidden="true">
          <i />
          <i />
          <i style={{ background: `rgb(${Array(3).fill(Math.round((p.lift ?? 0) * 255)).join(" ")})` }} />
          <i />
          <i />
        </span>
        {p.clip ? (
          <button type="button" className="pause" onClick={() => (playing ? film.current?.pause() : film.current?.play())}>
            {playing ? clipButton.pause : clipButton.play}
          </button>
        ) : null}
      </div>
      <figcaption>{p.sign}</figcaption>
    </figure>
  );
}
