"use client";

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
    <button type="button" className="theme" onClick={flip} aria-label="Switch between home (light) and away (dark)">
      <span className="home">home</span>
      <span className="away">away</span>
    </button>
  );
}
