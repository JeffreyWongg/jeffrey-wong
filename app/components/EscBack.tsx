"use client";

import { useEffect } from "react";

/** Esc on a page of its own does what its "back" link does, like it does on the front page. */
export default function EscBack() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      document.querySelector<HTMLAnchorElement>(".solo .back")?.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
