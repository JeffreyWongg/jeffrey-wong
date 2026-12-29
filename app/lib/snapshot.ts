import { PX } from "./dither";

const clear = (colour: string) => /, 0\)$|\/ 0\)$/.test(colour) || colour === "transparent";

/**
 * A small picture of what's on the screen right now, one pixel for every dot: boxes, words, logos and the pixel art,
 * each where the browser put it. The opening uses it to know where every dot has to land.
 */
export function snapshot(roots: Element[], w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return null;
  c.scale(1 / PX, 1 / PX);
  c.textBaseline = "alphabetic";
  const onScreen = (box: DOMRect) => box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < h * PX && box.left < w * PX;
  const range = document.createRange();

  const walk = (el: Element) => {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return;
    if (style.display !== "contents" && !el.checkVisibility()) return; // in a card that is closed
    const box = el.getBoundingClientRect();
    if (style.display !== "contents" && onScreen(box)) {
      if (!clear(style.backgroundColor) && style.position !== "sticky") {
        c.fillStyle = style.backgroundColor;
        c.fillRect(box.left, box.top, box.width, box.height);
      }
      if (el instanceof HTMLCanvasElement || (el instanceof HTMLImageElement && el.complete && el.naturalWidth)) {
        c.imageSmoothingEnabled = el instanceof HTMLImageElement;
        if (el.width) c.drawImage(el, box.left, box.top, box.width, box.height);
        return;
      }
      if (el instanceof SVGSVGElement) {
        // the icons are one path on a small grid
        const view = el.viewBox.baseVal;
        c.save();
        c.translate(box.left, box.top);
        if (view?.width) {
          c.scale(box.width / view.width, box.height / view.height);
          c.translate(-view.x, -view.y);
        }
        c.fillStyle = style.color;
        for (const path of el.querySelectorAll("path")) {
          const d = path.getAttribute("d");
          if (d) c.fill(new Path2D(d));
        }
        for (const r of el.querySelectorAll("rect")) c.fillRect(r.x.baseVal.value, r.y.baseVal.value, r.width.baseVal.value, r.height.baseVal.value);
        c.restore();
        return;
      }
    }
    c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    for (const child of el.childNodes) {
      if (child instanceof Element) {
        walk(child);
        c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      } else if (child instanceof Text) {
        c.fillStyle = style.color;
        for (const word of child.data.matchAll(/\S+/g)) {
          range.setStart(child, word.index);
          range.setEnd(child, word.index + word[0].length);
          const at = range.getBoundingClientRect();
          if (!onScreen(at)) continue;
          const size = c.measureText(word[0]);
          const up = size.fontBoundingBoxAscent;
          c.fillText(word[0], at.left, at.top + (at.height * up) / (up + size.fontBoundingBoxDescent));
        }
      }
    }
  };
  roots.forEach(walk);
  return c.getImageData(0, 0, w, h).data;
}
