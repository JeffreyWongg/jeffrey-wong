import CourtLines from "./components/CourtLines";
import Foot from "./components/Foot";
import Stage from "./components/Stage";
import ThemeToggle from "./components/ThemeToggle";
import { lostPage, site } from "./lib/content";
import { titled } from "./lib/meta";

export const metadata = { title: titled(lostPage.title) };

export default function NotFound() {
  return (
    <>
      <CourtLines />
      <div className="column">
        <header className="top">
          {/* a full page load, so the home page starts fresh */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="brand">
            {site.name}
          </a>
          <nav className="menu" aria-label="Main">
            <ThemeToggle />
          </nav>
        </header>
        <main className="lost">
          <Stage only="airball" />
          <h1>{lostPage.title}</h1>
          <p>{lostPage.line}</p>
          <div className="links">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="name">
              {lostPage.back}
            </a>
          </div>
        </main>
        <Foot />
      </div>
    </>
  );
}
