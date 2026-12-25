import Image from "next/image";
import Link from "next/link";
import { about, contact, experience, pathTo, resume, work, type Entry, type Link as Target } from "../lib/content";
import CopyButton from "./CopyButton";
import Icon from "./Icon";

const short = (e: Entry) => (e.slug === "paper" ? (e.short ?? e.name) : e.name);

function Panel({ id, title, icon, scene, bare, children }: { id: string; bare?: boolean; title: string; icon?: Entry["icon"]; scene?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={bare ? "panel bare" : "panel"} tabIndex={-1} data-panel-scene={scene} aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`}>
          {icon ? <Icon name={icon} size={22} /> : null}
          {title}
        </h2>
        <Link href="/" className="back">
          back
        </Link>
      </header>
      {children}
    </section>
  );
}

const Go = ({ label, href, icon }: Target) => {
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {label.toLowerCase()}
    </>
  );
  return href.startsWith("/") ? (
    <Link className="name" href={href}>
      {inside}
    </Link>
  ) : (
    <a className="name" href={href} target="_blank" rel="noopener noreferrer">
      {inside}
    </a>
  );
};

const Rows = ({ title, entries }: { title: string; entries: Entry[] }) => (
  <>
    <h3>{title}</h3>
    <ul>
      {entries.map((e) => (
        <li key={e.slug}>
          <Link href={pathTo(e.slug)} data-scene={e.scene} data-caption={e.oneLiner.toLowerCase().replace(/\.$/, "")}>
            <b>
              <Icon name={e.icon} />
              {short(e)}
            </b>
            <span>{entries === experience ? `${e.tag}, ${e.year}` : e.tag}</span>
          </Link>
        </li>
      ))}
    </ul>
  </>
);

/** One project, job or paper. */
export function Detail({ entry: e }: { entry: Entry }) {
  const list = experience.includes(e) ? experience : work;
  const next = list[(list.indexOf(e) + 1) % list.length];
  const job = list === experience;
  const pictures = [e.image, e.beside].filter((p) => p !== undefined);
  const shown = pictures.map((p) => (
    <Image key={p.src} src={p.src} alt={p.alt} width={1280} height={560} sizes="(max-width: 704px) 100vw, 672px" style={p.focus ? { objectPosition: p.focus } : undefined} />
  ));
  return (
    <Panel id={e.slug} title={e.name} icon={e.icon} scene={e.scene} bare={!e.image}>
      {shown.length ? <div className="shot">{shown}</div> : null}
      <p className="lead">{e.oneLiner}</p>
      {e.points ? (
        <ul className="points">
          {e.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : (
        <p>{e.description}</p>
      )}
      {e.sections?.map((section) => (
        <section key={section.title} className="part">
          <h3>{section.title}</h3>
          <p>{section.text}</p>
        </section>
      ))}
      {e.result ? (
        <p className="result">
          <Icon name="trophy" />
          {e.result}
        </p>
      ) : null}
      <p className="soft">
        {job ? `${e.tag}. ` : e.status ? `${e.status}. ` : null}
        {e.year}
        {e.stack.length ? `. ${e.stack.join(", ")}` : null}
      </p>
      <div className="links">
        {e.links.map((link) => (
          <Go key={link.href} {...link} />
        ))}
        <Link className="onward more" href="/work">
          more work
        </Link>
        <Link className="onward" href={pathTo(next.slug)} data-scene={next.scene} data-caption={next.oneLiner.toLowerCase().replace(/\.$/, "")}>
          next<span className="sr-only">: {short(next)}</span>
          <Icon name="next" size={14} />
        </Link>
      </div>
    </Panel>
  );
}

export function Work() {
  return (
    <Panel id="work" title="Work">
      <Rows title="projects" entries={work} />
      <Rows title="jobs and teams" entries={experience} />
    </Panel>
  );
}

export function About() {
  return (
    <Panel id="about" title="About">
      <dl>
        {about.map((group) => (
          <div key={group.label}>
            <dt>{group.label}</dt>
            {group.lines.map((line) => (
              <dd key={line.text}>
                <Icon name={line.icon} />
                <span>{line.text}</span>
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function Contact() {
  return (
    <Panel id="contact" title="Contact">
      <p>{contact.line}</p>
      <ul className="emails">
        <li>
          <Icon name="mail" />
          <a href={`mailto:${contact.email}`} className="email">
            {contact.email}
          </a>
          <CopyButton text={contact.email} name="email" />
        </li>
        <li>
          <Icon name="paper" />
          <a href={resume.file} target="_blank" rel="noopener noreferrer" className="email">
            resume
          </a>
          <CopyButton text={resume.file} name="resume link" label="copy link" />
        </li>
      </ul>
      <div className="links">
        {[...contact.links, ...contact.more].map((link) => (
          <Go key={link.href} {...link} />
        ))}
      </div>
    </Panel>
  );
}
