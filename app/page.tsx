import Chat from "./components/Chat";
import CommitGraph from "./components/CommitGraph";
import CourtLines from "./components/CourtLines";
import Drop from "./components/Drop";
import Foot from "./components/Foot";
import Icon from "./components/Icon";
import Intro from "./components/Intro";
import PanelKeys from "./components/PanelKeys";
import Panels from "./components/Panels";
import ResumePop from "./components/ResumePop";
import Sentence from "./components/Sentence";
import Stage from "./components/Stage";
import Tabs from "./components/Tabs";
import Top from "./components/Top";
import { contact, headline, projects, site, story, type Sentence as Parts } from "./lib/content";

/** Live site, code and video buttons for a line that starts with a project. */
function Quick({ parts }: { parts: Parts }) {
  const first = parts[0];
  const project = typeof first === "object" ? projects.find((p) => first.href === `#${p.slug}`) : null;
  if (!project) return null;
  return (
    // a mouse shortcut: the same links are on the project's own page, so the keyboard skips them
    <span className="quick" aria-hidden="true">
      {project.links.map((link) => (
        <a key={link.href} href={link.href} tabIndex={-1} target="_blank" rel="noopener noreferrer" title={link.label.toLowerCase()} data-scene={project.scene} data-caption={`${project.name}, ${link.label}`.toLowerCase()}>
          <Icon name={link.icon ?? "globe"} />
        </a>
      ))}
    </span>
  );
}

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
              <dl className="facts">
                {story.map((group) => (
                  <div key={group.label} data-kind={group.label}>
                    <dt>
                      {group.label}
                    </dt>
                    <dd>
                      {group.more ? (
                        <a href={group.more.href} className="act all" data-scene={group.more.scene} data-caption={group.more.caption}>
                          more<span className="sr-only"> {group.label}</span>
                        </a>
                      ) : null}
                      {group.lines.map((parts, i) => (
                        <div key={i} className={`line${parts.includes(" ") || parts.every((part) => typeof part === "string") ? " items" : ""}${group.drops ? " has-drop" : ""}`}>
                          <Sentence parts={parts} />
                          {group.label === "projects" ? <Quick parts={parts} /> : null}
                          {group.drops?.[i] ? <Drop items={group.drops[i]} about={parts.length > 2 ? group.label : parts.map((part) => (typeof part === "string" ? "" : part.text)).join("")} /> : null}
                        </div>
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
        <Foot />
      </div>
      <Tabs />
      <PanelKeys />
      <ResumePop />
    </>
  );
}
