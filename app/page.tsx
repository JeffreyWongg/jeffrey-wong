import Chat from "./components/Chat";
import CommitGraph from "./components/CommitGraph";
import CourtLines from "./components/CourtLines";
import Drop from "./components/Drop";
import Foot from "./components/Foot";
import Intro from "./components/Intro";
import PanelKeys from "./components/PanelKeys";
import Panels from "./components/Panels";
import ResumePop from "./components/ResumePop";
import Sentence from "./components/Sentence";
import Stage from "./components/Stage";
import Tabs from "./components/Tabs";
import Tile from "./components/Tile";
import Top from "./components/Top";
import { contact, headline, site, story, tiles } from "./lib/content";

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

// Runs before the first paint, so the stadium covers the page from the start instead of dropping in late. It plays when
// someone arrives or reloads, but not when they come back from another page here, follow a link to a section, or have
// Reduce motion on.
const arrive = `try{var n=performance.getEntriesByType("navigation")[0];if(!location.hash&&n&&n.type!=="back_forward"&&!(n.type==="navigate"&&document.referrer.indexOf(location.origin)===0)&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="wait"}catch(e){}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: arrive }} />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person }} />
      <Intro />
      <CourtLines />
      <div className="column">
        <Top />
        <main id="main" tabIndex={-1}>
          {headline.map((parts, i) => (
            <Sentence key={i} parts={parts} />
          ))}
          <Stage />
          <div className="under">
            <div className="story">
              <ul className="tiles">
                {tiles.map((tile) => (
                  <li key={tile.slug}>
                    <a href={`#${tile.slug}`} className="tile" data-scene={tile.scene} data-caption={tile.caption}>
                      <Tile still={tile.still} />
                      <b>{tile.name}</b>
                      <span>{tile.line}</span>
                    </a>
                  </li>
                ))}
              </ul>
              {story.map((group) => (
                <div key={group.label} className="lines" data-kind={group.label}>
                  {group.lines.map((parts, i) => (
                    <Sentence key={i} parts={parts} />
                  ))}
                  {group.drop ? <Drop items={group.drop} about={group.label} /> : null}
                </div>
              ))}
              <CommitGraph />
            </div>
            <Panels />
          </div>
          <Chat />
        </main>
        <Foot />
      </div>
      <Tabs />
      <PanelKeys />
      <ResumePop />
    </>
  );
}
