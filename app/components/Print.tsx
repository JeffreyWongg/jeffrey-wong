"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { inks, print } from "../lib/dither";
import { photoHint, type Picture } from "../lib/content";

/** A photo, printed in the same dots as every drawing here. Pointing at it (or pressing it) shows the real one. */
export default function Print({ picture: p }: { picture: Picture }) {
  const box = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const [real, setReal] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const img = box.current?.querySelector("img");
    const out = canvas?.getContext("2d");
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !img || !out || !pen) return;
    const paint = () => {
      // one dot a pixel: half the size of the drawings' dots, because faces need it
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || !img.complete || !img.naturalWidth) return;
      canvas.width = pen.canvas.width = w;
      canvas.height = pen.canvas.height = h;
      // the same crop as object-fit: cover
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const [fx, fy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      pen.imageSmoothingQuality = "high";
      pen.drawImage(img, (w - img.naturalWidth * scale) * fx, (h - img.naturalHeight * scale) * fy, img.naturalWidth * scale, img.naturalHeight * scale);
      const image = pen.getImageData(0, 0, w, h);
      const { data } = image;
      const grey = new Float32Array(w * h);
      const warm = new Uint8Array(w * h);
      for (let i = 0; i < grey.length; i++) {
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
        const light = r * 0.3 + g * 0.59 + b * 0.11;
        grey[i] = p.paper ? 255 - light : light; // a white page is turned over, so it isn't a lamp in a dark arena
        warm[i] = p.warm && r > 90 && r - g > 35 && r - b > 60 ? 1 : 0;
      }
      // use the whole range from dark to light, and sharpen, because dots soften everything
      const sorted = Float32Array.from(grey).sort();
      const low = sorted[Math.floor(sorted.length * 0.02)];
      const high = Math.max(sorted[Math.floor(sorted.length * 0.98)], low + 40);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const near = (grey[y * w + Math.max(x - 1, 0)] + grey[y * w + Math.min(x + 1, w - 1)] + grey[Math.max(y - 1, 0) * w + x] + grey[Math.min(y + 1, h - 1) * w + x]) / 4;
          const v = ((grey[i] + (grey[i] - near) * 0.7 - low) / (high - low)) * 255;
          data[i * 4] = warm[i] ? 0 : v;
          data[i * 4 + 1] = warm[i] ? Math.max(v, 150) : 0;
        }
      print(out, w, h, inks(canvas), () => data);
    };
    const size = new ResizeObserver(paint);
    size.observe(canvas);
    img.addEventListener("load", paint);
    return () => {
      size.disconnect();
      img.removeEventListener("load", paint);
    };
  }, [p]);

  return (
    <button ref={box} type="button" className="print" aria-pressed={real} data-real={real ? "" : undefined} data-hint={photoHint} onClick={() => setReal(!real)}>
      <Image src={p.src} alt={p.alt} width={p.size?.[0] ?? 1280} height={p.size?.[1] ?? 560} sizes="(max-width: 719px) 100vw, 640px" style={p.focus ? { objectPosition: p.focus } : undefined} />
      <canvas ref={ref} aria-hidden="true" />
    </button>
  );
}
