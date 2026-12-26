import { contact, nav, site } from "../lib/content";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";

/** The name and menu. `away` is for pages other than the front one, where links lead back to it. */
export default function Top({ away }: { away?: boolean }) {
  const to = (href: string) => (away && href.startsWith("#") ? `/${href.slice(1)}` : href);
  return (
    <header className="top">
      <h1>
        <a href={away ? "/" : "#"}>{site.name}</a>
      </h1>
      <nav className="menu" aria-label="Main">
        {nav.map((item) => (
          <a key={item.label} href={to(item.href)} className={item.href.endsWith("pdf") ? "word cv" : "word"} target={item.href.endsWith("pdf") ? "_blank" : undefined}>
            {item.label}
          </a>
        ))}
        {contact.links.map((item) => (
          <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="social" aria-label={item.label} title={item.label}>
            <Icon name={item.icon ?? "globe"} />
          </a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
