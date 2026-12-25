import { experience, paper, projects, type Project } from "../lib/content";

const Close = () => (
  <a href="#" className="close">
    close
  </a>
);

function Detail({ project }: { project: Project }) {
  return (
    <section id={project.slug} className="panel" tabIndex={-1} data-panel-scene={project.scene} aria-labelledby={`${project.slug}-title`}>
      <header>
        <h2 id={`${project.slug}-title`}>{project.name}</h2>
        <Close />
      </header>
      <p>{project.description}</p>
      {project.result ? <p className="result">{project.result}</p> : null}
      <p className="soft">
        {project.year}. {project.status ? `${project.status}. ` : null}
        {project.stack.join(", ")}
      </p>
      <p className="links">
        {project.links.map((link) => (
          <a key={link.href} className="name" href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label.toLowerCase()}
          </a>
        ))}
        <a className="name" href="#work">
          all work
        </a>
      </p>
    </section>
  );
}

export default function Panels() {
  return (
    <>
      <section id="work" className="panel" tabIndex={-1} aria-labelledby="work-title">
        <header>
          <h2 id="work-title">Work</h2>
          <Close />
        </header>
        <ul>
          {[...projects, paper].map((p) => (
            <li key={p.slug}>
              <a href={`#${p.slug}`} data-scene={p.scene} data-caption={p.oneLiner.toLowerCase().replace(/\.$/, "")}>
                <b>{p.slug === "paper" ? "Drone paper" : p.name}</b>
                <span>{p.tag}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul>
          {experience.map((r) => (
            <li key={r.org}>
              <a href={r.href} target="_blank" rel="noopener noreferrer" data-scene={r.scene} data-caption={r.dates.toLowerCase()}>
                <b>{r.org}</b>
                <span>{r.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      {[...projects, paper].map((p) => (
        <Detail key={p.slug} project={p} />
      ))}
    </>
  );
}
