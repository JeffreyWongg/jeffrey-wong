"use client";

import { useEffect } from "react";

/** On a page of its own, "back" returns to the page someone came from here, or goes up a level. Esc does the same. */
export default function EscBack() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      document.querySelector<HTMLAnchorElement>(".solo .back")?.click();
    };
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target instanceof Element) || !e.target.closest(".solo .back")) return;
      if (history.length < 2 || !document.referrer.startsWith(`${location.origin}/`)) return;
      e.preventDefault();
      history.back();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
