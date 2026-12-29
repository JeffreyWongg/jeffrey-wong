import type { Ctx } from "./scenes";

/** Every picture on the site is printed the same way: a tiny greyscale drawing turned into dots of two colours. */
export const PX = 2; // one dot is 2 CSS pixels
export const GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => ((n + 0.5) / 16) * 255);

const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);

/** The two colours come from the canvas's own CSS: `color` is the ink, `caret-color` the accent. */
export function inks(canvas: HTMLCanvasElement) {
  const style = getComputedStyle(canvas);
  return { ink: rgb(style.color), hot: rgb(style.caretColor) };
}

/** `pick` chooses the drawing for each dot, so one can dissolve into the next. */
export function print(out: Ctx, w: number, h: number, { ink, hot }: { ink: number[]; hot: number[] }, pick: (x: number, y: number) => Uint8ClampedArray) {
  const img = out.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const src = pick(x, y);
      if (Math.max(src[i], src[i + 1]) <= GRID[(y & 3) * 4 + (x & 3)]) continue;
      const c = src[i + 1] > src[i] ? hot : ink;
      img.data[i] = c[0];
      img.data[i + 1] = c[1];
      img.data[i + 2] = c[2];
      img.data[i + 3] = 255;
    }
  out.putImageData(img, 0, 0);
  return img.data;
}
