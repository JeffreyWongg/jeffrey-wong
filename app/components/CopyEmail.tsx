"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("copy email");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("copied");
    } catch {
      setLabel("couldn't copy, select it instead");
    }
    setTimeout(() => setLabel("copy email"), 1800);
  };
  return (
    <button type="button" className="name" onClick={copy}>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
