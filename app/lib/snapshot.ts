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
    if (style.position === "absolute" && box.width <= 1.5 && box.height <= 1.5) return; // only for screen readers
    if (style.display !== "contents" && onScreen(box)) {
      if (!clear(style.backgroundColor) && style.position !== "sticky") {
        c.fillStyle = style.backgroundColor;
        c.fillRect(box.left, box.top, box.width, box.height);
      }
      const level = el instanceof HTMLElement ? Number(el.dataset.level) : 0;
      if (level > 0 && level < 4) {
        // a busy day on the graph: more dots, the busier
        c.fillStyle = style.getPropertyValue("--accent");
        for (let y = 0; y < box.height - 3; y += PX)
          for (let x = 0; x < box.width - 3; x += PX) if ([0, 2, 3, 1][((y / PX) % 2) * 2 + ((x / PX) % 2)] < level) c.fillRect(box.left + x, box.top + y, PX, PX);
      }
      if (el instanceof HTMLCanvasElement || (el instanceof HTMLImageElement && el.complete && el.naturalWidth)) {
        c.imageSmoothingEnabled = el instanceof HTMLImageElement;
        if (style.filter !== "none" && "filter" in c) c.filter = style.filter;
        if (style.mixBlendMode === "multiply") c.globalCompositeOperation = "multiply";
        if (el.width) c.drawImage(el, box.left, box.top, box.width, box.height);
        c.globalCompositeOperation = "source-over";
        if ("filter" in c) c.filter = "none";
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
    // a box that scrolls only shows what's inside it
    const cut = style.display !== "contents" && style.overflowY !== "visible" && box.width > 0;
    if (cut) {
      c.save();
      c.beginPath();
      c.rect(box.left, box.top, box.width, box.height);
      c.clip();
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
    if (cut) c.restore();
  };
  roots.forEach(walk);
  return c.getImageData(0, 0, w, h).data;
}
