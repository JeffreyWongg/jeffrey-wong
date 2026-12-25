import CopyEmail from "./CopyEmail";
import { about, contact, experience, paper, projects, type Entry, type Link } from "../lib/content";

const work = [...projects, paper];

function Panel({ id, title, scene, children }: { id: string; title: string; scene?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="panel" tabIndex={-1} data-panel-scene={scene} aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`}>{title}</h2>
        <a href="#" className="back">
          back
        </a>
      </header>
      {children}
    </section>
  );
}

const Go = ({ label, href }: Link) => (
  <a className="name" href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
    {label.toLowerCase()}
  </a>
);

const Rows = ({ entries }: { entries: Entry[] }) => (
  <ul>
    {entries.map((e) => (
      <li key={e.slug}>
        <a href={`#${e.slug}`} data-scene={e.scene} data-caption={e.oneLiner.toLowerCase().replace(/\.$/, "")}>
          <b>{e.slug === "paper" ? "Drone paper" : e.name}</b>
          <span>{e.tag}</span>
        </a>
      </li>
    ))}
  </ul>
);

export default function Panels() {
  return (
    <>
      <Panel id="work" title="Work">
        <Rows entries={work} />
        <Rows entries={experience} />
      </Panel>
      <Panel id="about" title="About">
        <dl>
          {about.map((group) => (
            <div key={group.label}>
              <dt>{group.label}</dt>
              {group.lines.map((line) => (
                <dd key={line}>{line}</dd>
              ))}
            </div>
          ))}
        </dl>
      </Panel>
      <Panel id="contact" title="Contact">
        <p>{contact.line}</p>
        <p className="email">{contact.email}</p>
        <div className="links">
          <CopyEmail email={contact.email} />
          {contact.links.map((link) => (
            <Go key={link.href} {...link} />
          ))}
        </div>
      </Panel>
      {[...work, ...experience].map((e) => (
        <Panel key={e.slug} id={e.slug} title={e.name} scene={e.scene}>
          <p>{e.description}</p>
          {e.result ? <p className="result">{e.result}</p> : null}
          <p className="soft">
            {e.tag === e.status || experience.includes(e) ? `${e.tag}. ` : null}
            {e.year}
            {e.stack.length ? `. ${e.stack.join(", ")}` : null}
          </p>
          <div className="links">
            {e.links.map((link) => (
              <Go key={link.href} {...link} />
            ))}
            <Go label="all work" href="#work" />
          </div>
        </Panel>
      ))}
    </>
  );
}
