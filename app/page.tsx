import Chat from "./components/Chat";
import CommitGraph from "./components/CommitGraph";
import CourtLines from "./components/CourtLines";
import Drop from "./components/Drop";
import Four from "./components/Four";
import Glide from "./components/Glide";
import Foot from "./components/Foot";
import List from "./components/List";
import Morph from "./components/Morph";
import Intro from "./components/Intro";
import PanelKeys from "./components/PanelKeys";
import Panels from "./components/Panels";
import ResumePop from "./components/ResumePop";
import Sentence from "./components/Sentence";
import Stage from "./components/Stage";
import Tabs from "./components/Tabs";
import Tiles from "./components/Tiles";
import Top from "./components/Top";
import { contact, headline, made, site, story, tiles } from "./lib/content";

/** Tells search engines who this page is about. All of it is hard-coded in content.ts. */
const person = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  description: site.description,
  jobTitle: "AI Engineer Intern",
  worksFor: { "@type": "Organization", name: "Futurify", url: "https://futurify.io" },
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Toronto" },
  sameAs: contact.links.map((link) => link.href),
});

// Runs before the first paint, so the opening covers the page from the start instead of dropping in late. It also sends for the paper. It plays when
// someone arrives or reloads, but not when they come back from another page here, follow a link to a section, or have
// Reduce motion on.
const arrive = `try{var n=performance.getEntriesByType("navigation")[0];if(!location.hash&&n&&n.type!=="back_forward"&&!(n.type==="navigate"&&document.referrer.indexOf(location.origin)===0)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="wait";var p=new Image();p.fetchPriority="high";p.src="/work/resume-page"+(innerWidth<720?"-small":"")+".webp"}}catch(e){}`;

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
              <div className="made">
                <h2>
                  {made.title} <a href="#work" className="name">{made.all}</a>
                </h2>
                <Tiles items={tiles.slice(0, 4)} />
              </div>
              {story.map((group) => (
                <div key={group.label} className="lines" data-kind={group.label}>
                  {group.four ? <Four label={group.label} items={group.four} /> : null}
                  {group.lines.map((parts, i) => (
                    <Sentence key={i} parts={parts} />
                  ))}
                  {group.list ? <List title={group.label} items={group.list} /> : null}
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
      <Glide />
      <PanelKeys />
      <Morph />
      <ResumePop />
    </>
  );
}
