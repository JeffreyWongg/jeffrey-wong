import { nav, site } from "../lib/content";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 bg-bg">
      <div className="mx-auto flex max-w-[760px] flex-wrap items-center justify-between gap-x-6 px-5">
        <a href="#top" className="inline-flex min-h-11 items-center font-medium">
          {site.name}
        </a>
        <nav aria-label="Main" className="flex gap-5">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="inline-flex min-h-11 items-center text-muted hover:text-ink">
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
