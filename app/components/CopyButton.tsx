"use client";

import { useState } from "react";
import Icon from "./Icon";

/** Copies `text`. A path like /resume.pdf is copied as a full link. */
export default function CopyButton({ text, name, label: idle = "copy" }: { text: string; name: string; label?: string }) {
  const [label, setLabel] = useState(idle);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.startsWith("/") ? location.origin + text : text);
      setLabel("copied");
    } catch {
      setLabel("can't copy");
    }
    setTimeout(() => setLabel(idle), 1800);
  };
  return (
    <button type="button" className="name" onClick={copy} aria-label={`Copy ${name}`}>
      <Icon name="copy" />
      <span aria-live="polite">{label}</span>
    </button>
  );
}
