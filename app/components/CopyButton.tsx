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
      setLabel("failed");
    }
    setTimeout(() => setLabel(idle), 1800);
  };
  return (
    <button type="button" className="name" data-state={label === idle ? undefined : label} onClick={copy} aria-label={`Copy ${name}`}>
      <Icon name={label === "copied" ? "check" : "copy"} />
      {/* a hidden label holds the width, so the button doesn't move when it changes */}
      <span className="swap">
        <span aria-hidden="true">{idle}</span>
        <span aria-live="polite">{label}</span>
      </span>
    </button>
  );
}
