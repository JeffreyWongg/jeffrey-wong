"use client";

import Icon from "./Icon";

export default function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "away" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "home" : "away";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {}
  };
  return (
    <button type="button" className="theme" onClick={flip} aria-label="Switch between light and dark" title="light / dark">
      <span className="home">
        <Icon name="sun" />
        <b>home</b>
      </span>
      <span className="away">
        <Icon name="moon" />
        <b>away</b>
      </span>
    </button>
  );
}
