"use client";

/** Loading screen: a basketball and the title draw themselves in pen, then the page fades away. */
export default function Loader({ done }: { done: boolean }) {
  return (
    <div className="loader" data-done={done} aria-hidden={done}>
      <svg viewBox="0 0 200 200" className="loader-ball" fill="none" strokeLinecap="round">
        <circle cx="100" cy="100" r="78" pathLength="1" className="d d1" />
        <path d="M22 100 H178" pathLength="1" className="d d2" />
        <path d="M100 22 V178" pathLength="1" className="d d2" />
        <path d="M46 44 C 80 76, 80 124, 46 156" pathLength="1" className="d d3" />
        <path d="M154 44 C 120 76, 120 124, 154 156" pathLength="1" className="d d3" />
        <ellipse cx="100" cy="100" rx="120" ry="30" pathLength="1" className="d d4" transform="rotate(-18 100 100)" />
      </svg>
      <h1 className="loader-title" aria-label="jeffrey's world">
        {"jeffrey's world".split("").map((c, i) => (
          <span key={i} style={{ animationDelay: `${1.3 + i * 0.06}s` }}>
            {c === " " ? " " : c}
          </span>
        ))}
      </h1>
      <p className="loader-sub">sharpening pencils…</p>
      <div className="loader-bar">
        <i />
      </div>
    </div>
  );
}
