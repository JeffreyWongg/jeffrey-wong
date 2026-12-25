"use client";

import { useEffect, useRef, useState } from "react";

/** The label over a square in the contribution graph. Follows the mouse, or a finger dragged across. */
export default function DayTip() {
  const ref = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const year = ref.current?.parentElement;
    const grid = year?.querySelector<HTMLElement>(".days");
    if (!year || !grid) return;
    let lit: HTMLElement | null = null;
    const light = (cell: HTMLElement | null) => {
      if (cell === lit) return;
      lit?.removeAttribute("data-lit");
      cell?.setAttribute("data-lit", "");
      lit = cell;
      if (!cell) return setTip(null);
      const box = year.getBoundingClientRect();
      const at = cell.getBoundingClientRect();
      setTip({ text: cell.dataset.tip ?? "", x: at.left + at.width / 2 - box.left, y: box.bottom - at.top + 5 });
    };
    // found by position, so there are no gaps between the tiny squares
    const find = (e: PointerEvent) => {
      const box = grid.getBoundingClientRect();
      const weeks = Math.ceil(grid.children.length / 7);
      const col = Math.min(weeks - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * weeks)));
      const row = Math.min(6, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * 7)));
      light((grid.children[col * 7 + row] as HTMLElement | undefined) ?? null);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") light(null);
    };
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !grid.contains(e.target)) light(null);
    };
    const off = new AbortController();
    const opts = { signal: off.signal };
    grid.addEventListener("pointerdown", find, opts);
    grid.addEventListener("pointermove", find, opts);
    grid.addEventListener("pointerleave", leave, opts);
    document.addEventListener("pointerdown", away, opts);
    return () => {
      off.abort();
      lit?.removeAttribute("data-lit");
    };
  }, []);

  return (
    <span ref={ref} className="tip" hidden={!tip} style={tip ? { left: `clamp(7.2rem, ${tip.x}px, 100% - 7.2rem)`, bottom: tip.y } : undefined}>
      {tip?.text}
    </span>
  );
}
