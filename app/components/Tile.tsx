"use client";

import { useEffect, useRef } from "react";
import { inks, print, PX } from "../lib/dither";
import { stills, type StillName } from "../lib/stills";

/** A project's picture, printed small. Pointing at it plays the project's scene in the big one. */
export default function Tile({ still }: { still: StillName }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const out = canvas?.getContext("2d");
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !out || !pen) return;
    const paint = () => {
      const w = Math.floor(canvas.clientWidth / PX);
      const h = Math.floor(canvas.clientHeight / PX);
      if (!w || !h) return;
      canvas.width = pen.canvas.width = w;
      canvas.height = pen.canvas.height = h;
      pen.fillStyle = "#000";
      pen.fillRect(0, 0, w, h);
      stills[still](pen, w, h);
      const { data } = pen.getImageData(0, 0, w, h);
      print(out, w, h, inks(canvas), () => data);
    };
    const size = new ResizeObserver(paint);
    size.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const system = matchMedia("(prefers-color-scheme: dark)");
    system.addEventListener("change", paint);
    return () => {
      size.disconnect();
      theme.disconnect();
      system.removeEventListener("change", paint);
    };
  }, [still]);

  return <canvas ref={ref} aria-hidden="true" />;
}
