import ExternalLink from "../components/ExternalLink";
import Section from "../components/Section";
import { projects } from "../lib/content";

export default function Work() {
  return (
    <Section id="work" title="Work">
      <ul className="space-y-12">
        {projects.map((project) => (
          <li key={project.slug}>
            <h3 className="text-xl font-medium">{project.name}</h3>
            <p className="text-sm text-muted">
              {project.year}
              {project.status ? ` · ${project.status}` : null}
            </p>
            <p className="mt-2">{project.oneLiner}</p>
            <p className="mt-2 text-muted">{project.description}</p>
            {project.result ? <p className="mt-2">{project.result}</p> : null}
            <p className="mt-3 font-mono text-sm text-muted">{project.stack.join(" · ")}</p>
            {project.links.length > 0 ? (
              <div className="mt-1 flex gap-5">
                {project.links.map((link) => (
                  <ExternalLink key={link.href} {...link} />
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
