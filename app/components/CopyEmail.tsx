"use client";

import { useState } from "react";
import Icon from "./Icon";

export default function CopyEmail({ email, note }: { email: string; note: string }) {
  const [label, setLabel] = useState("copy");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("copied");
    } catch {
      setLabel("select it");
    }
    setTimeout(() => setLabel("copy"), 1800);
  };
  return (
    <button type="button" className="name" onClick={copy} aria-label={`Copy ${note} email`}>
      <Icon name="copy" />
      <span aria-live="polite">{label}</span>
    </button>
  );
}
