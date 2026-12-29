import { about, aboutLine, contact, entries, experience, paper, praise, projects, resume, tiles, type Entry, type Link } from "../lib/content";
import { to } from "../lib/paths";
import CopyButton from "./CopyButton";
import Cups from "./Cups";
import Icon from "./Icon";
import Photo from "./Photo";
import Tiles from "./Tiles";

const work = [...projects, paper];
const short = (e: Entry) => (e.slug === "paper" ? "IEEE Paper" : e.name);

function Panel({ id, title, icon, scene, bare, solo, children }: { id: string; bare?: boolean; solo?: boolean; title: string; icon?: Entry["icon"]; scene?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`panel${bare ? " bare" : ""}${solo ? " solo" : ""}`} tabIndex={-1} data-panel-scene={scene} aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`}>
          {icon ? <Icon name={icon} size={22} /> : null}
          {title}
        </h2>
        <a href={entries.some((e) => e.slug === id) ? to("#work", solo) : solo ? "/" : "#"} className="back">
          back
        </a>
      </header>
      {children}
    </section>
  );
}

const Go = ({ label, href, icon }: Link) => (
  <a className="name" href={href} {...(/^http|pdf$/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
    {icon ? <Icon name={icon} /> : null}
    {label.toLowerCase()}
  </a>
);

/** A labelled group of the work list. */
const Rows = ({ title, entries, solo }: { title: string; entries: Entry[]; solo?: boolean }) => (
  <div className="rows">
    <h3>{title}</h3>
    <ul>
      {entries.map((e) => (
        <li key={e.slug}>
          <a href={to(`#${e.slug}`, solo)} data-scene={e.scene} data-caption={e.oneLiner.toLowerCase().replace(/\.$/, "")}>
            <b>
              <Icon name={e.icon} />
              {e.short ?? short(e)}
            </b>
            <span>{e.tag}</span>
            <time>{e.year}</time>
          </a>
        </li>
      ))}
    </ul>
  </div>
);

const Quote = ({ text, by }: { text: string; by: string }) => (
  <figure className="quote">
    <blockquote>&ldquo;{text}&rdquo;</blockquote>
    <figcaption>{by}</figcaption>
  </figure>
);

/** One project or job. `solo` is its own page, at /work/slug. */
export function Detail({ entry: e, solo }: { entry: Entry; solo?: boolean }) {
  const list = experience.includes(e) ? experience : work;
  const next = list[(list.indexOf(e) + 1) % list.length];
  const job = list === experience;
  const [what, ...rest] = e.notes ?? []; // the first note says what it is, so it opens the page without a label
  const cups = tiles.find((tile) => tile.slug === e.slug)?.cups; // the same trophies as on the front page
  const pictures = [e.image, e.beside].filter((p) => p !== undefined);
  // what someone reads first; a photo goes beside it
  const words = (
    <>
      {e.result ? (
        <p className="result">
          {cups ? <Cups colours={cups.colours} size={17} /> : <Icon name={e.slug === "paper" ? "paper" : "trophy"} />}
          {e.result}
        </p>
      ) : null}
      {job ? (
        <p className="lead">
          {e.tag}, <span className="soft">{e.year}</span>
        </p>
      ) : (
        <p className="what">{what?.text ?? e.oneLiner}</p>
      )}
    </>
  );
  return (
    <Panel id={e.slug} title={e.name} icon={e.icon} scene={e.scene} bare={!e.image} solo={solo}>
      {pictures.length ? (
        <div className="brief">
          <div>{words}</div>
          <div className="shot">
            {pictures.map((p) => (
              <Photo key={p.src} picture={p} />
            ))}
          </div>
        </div>
      ) : (
        words
      )}
      {e.quote ? <Quote {...e.quote} /> : null}
      {e.points ? (
        <ul className="points">
          {e.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : rest.length ? (
        <dl className="notes">
          {rest.map((note) => (
            <div key={note.label}>
              <dt>{note.label}</dt>
              <dd>{note.text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>{e.description}</p>
      )}
      <dl className="notes end">
        {job ? null : (
          <div>
            <dt>when</dt>
            {/* a short line, so lowercase; the tools keep their names */}
            <dd>{[e.status, e.year].filter(Boolean).join(", ").toLowerCase()}</dd>
          </div>
        )}
        {e.stack.length ? (
          <div>
            <dt>{job ? "tools" : "built with"}</dt>
            <dd>{e.stack.join(", ")}</dd>
          </div>
        ) : null}
        {e.links.length ? (
          <div>
            <dt>{e.links.length > 1 ? "links" : "link"}</dt>
            <dd className="out">
              {e.links.map((link) => (
                <Go key={link.href} {...link} href={to(link.href, solo)} />
              ))}
            </dd>
          </div>
        ) : null}
      </dl>
      <a className="onward" href={to(`#${next.slug}`, solo)} data-scene={next.scene} data-caption={next.oneLiner.toLowerCase().replace(/\.$/, "")}>
        next: {next.short ?? short(next)}
        <Icon name="next" size={14} />
      </a>
    </Panel>
  );
}

/** The three menu pages. Like projects, each opens in place on the front page and has an address of its own. */
export const Work = ({ solo }: { solo?: boolean }) => (
  <Panel id="work" title="work" scene="reel" solo={solo}>
    <div className="made">
      <h3>projects</h3>
      <Tiles items={tiles} solo={solo} />
    </div>
    <Rows title="jobs" entries={experience} solo={solo} />
    <Rows title="paper" entries={[paper]} solo={solo} />
  </Panel>
);
export const About = ({ solo }: { solo?: boolean }) => (
  <Panel id="about" title="about" scene="room" solo={solo}>
    <p>{aboutLine}</p>
    <dl>
      {about.map((group) => (
        <div key={group.label}>
          <dt>{group.label}</dt>
          {group.lines.map((line) => (
            <dd key={line.name ?? line.note} className={line.under ? "under" : undefined}>
              {line.icon ? <Icon name={line.icon} /> : null}
              {line.name ? <b>{line.name}</b> : null}
              {line.note ? <span>{line.note}</span> : null}
              {line.when ? <time>{line.when}</time> : null}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  </Panel>
);
export const Contact = ({ solo }: { solo?: boolean }) => (
  <Panel id="contact" title="contact" scene="mail" solo={solo}>
    <ul className="emails">
      {contact.emails.map((email, i) => (
        <li key={email.address} className={i ? "second" : undefined}>
          <Icon name={email.icon} />
          <a href={`mailto:${email.address}`} className="email">
            {email.address}
          </a>
          {i ? <span className="soft">{email.note}</span> : null}
          <CopyButton text={email.address} name={`${email.note} email`} />
        </li>
      ))}
      <li>
        <Icon name="paper" />
        <a href={resume.file} target="_blank" rel="noopener noreferrer" className="email">
          resume
        </a>
        <CopyButton text={resume.file} name="resume link" label="copy link" />
      </li>
    </ul>
    <p>{contact.line}</p>
    <p>{contact.timeline}</p>
    <p>{contact.status}</p>
    <Quote {...praise} />
    <div className="links">
      {[...contact.links, ...contact.more].map((link) => (
        <Go key={link.href} {...link} />
      ))}
    </div>
  </Panel>
);

export default function Panels() {
  return (
    <>
      <Work />
      <About />
      <Contact />
      {entries.map((e) => (
        <Detail key={e.slug} entry={e} />
      ))}
    </>
  );
}
