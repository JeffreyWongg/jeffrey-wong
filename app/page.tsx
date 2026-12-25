import Chat from "./components/Chat";
import CommitGraph from "./components/CommitGraph";
import CourtLines from "./components/CourtLines";
import PanelKeys from "./components/PanelKeys";
import Panels from "./components/Panels";
import Sentence from "./components/Sentence";
import Stage from "./components/Stage";
import ThemeToggle from "./components/ThemeToggle";
import { contact, intro, nav, site, story } from "./lib/content";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <CourtLines />
      <div className="column">
        <header className="top">
          <h1>
            <a href="#">{site.name}</a>
          </h1>
          <nav aria-label="Main">
            {nav.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
            {contact.links.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="social">
                {item.label}
              </a>
            ))}
            <ThemeToggle />
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          {intro.map((parts, i) => (
            <Sentence key={i} parts={parts} />
          ))}
          <Stage />
          <div className="under">
            <div className="story">
              <dl className="facts">
                {story.map((group) => (
                  <div key={group.label}>
                    <dt>{group.label}</dt>
                    <dd>
                      {group.lines.map((parts, i) => (
                        <Sentence key={i} parts={parts} />
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              <CommitGraph />
            </div>
            <Panels />
          </div>
          <Chat />
        </main>
      </div>
      <PanelKeys />
    </>
  );
}
