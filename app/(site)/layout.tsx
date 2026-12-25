import Link from "next/link";
import Chat from "../components/Chat";
import CourtLines from "../components/CourtLines";
import Icon from "../components/Icon";
import Intro from "../components/Intro";
import NavLink from "../components/NavLink";
import PanelKeys from "../components/PanelKeys";
import ResumePop from "../components/ResumePop";
import Sentence from "../components/Sentence";
import Stage from "../components/Stage";
import ThemeToggle from "../components/ThemeToggle";
import { contact, headline, nav, site } from "../lib/content";

/** Tells search engines who this page is about. All of it is hard-coded in content.ts. */
const person = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  description: site.description,
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Toronto" },
  sameAs: contact.links.map((link) => link.href),
});

/** Everything that stays put while pages change: the header, the art, mini Jeffrey and the tab bar. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person }} />
      <Intro />
      <CourtLines />
      <div className="column">
        <header className="top">
          <h1>
            <Link href="/">{site.name}</Link>
          </h1>
          <nav className="menu" aria-label="Main">
            {nav.map((item) => (
              <NavLink key={item.label} href={item.href} className={item.href.endsWith("pdf") ? "word cv" : "word"}>
                {item.label}
              </NavLink>
            ))}
            {contact.links.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="social" aria-label={item.label} title={item.label}>
                <Icon name={item.icon ?? "globe"} />
              </a>
            ))}
            <ThemeToggle />
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          {headline.map((parts, i) => (
            <Sentence key={i} parts={parts} />
          ))}
          <Stage />
          <div className="under">{children}</div>
          <Chat />
        </main>
      </div>
      <nav className="tabs" aria-label="Tabs">
        <NavLink href="/">
          <Icon name="home" size={22} />
          home
        </NavLink>
        {nav.map((item) => (
          <NavLink key={item.label} href={item.href}>
            <Icon name={item.icon ?? "folder"} size={22} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <PanelKeys />
      <ResumePop />
    </>
  );
}
