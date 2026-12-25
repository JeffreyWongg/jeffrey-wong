import CommitGraph from "../components/CommitGraph";
import Drop from "../components/Drop";
import Icon from "../components/Icon";
import Sentence from "../components/Sentence";
import { pathTo, projects, story, type Sentence as Parts } from "../lib/content";

/** Code, Devpost and video buttons for a line that starts with a project. */
function Quick({ parts }: { parts: Parts }) {
  const first = parts[0];
  const project = typeof first === "object" ? projects.find((p) => first.href === pathTo(p.slug)) : null;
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

export default function Home() {
  return (
    <div className="story">
      <dl className="facts">
        {story.map((group) => (
          <div key={group.label} data-kind={group.label} id={group.label === "hackathons" ? group.label : undefined}>
            <dt>
              {group.label}
            </dt>
            <dd>
              {group.lines.map((parts, i) => (
                <div key={i} className={`line${parts.includes(" ") ? " items" : ""}${group.drops ? " has-drop" : ""}${typeof parts[0] === "string" ? " plain" : ""}`}>
                  <Sentence parts={parts} />
                  {group.label === "projects" ? <Quick parts={parts} /> : null}
                  {group.drops?.[i] ? <Drop items={group.drops[i]} about={parts.length > 3 ? group.label : parts.map((part) => (typeof part === "string" ? "" : part.text)).join("")} /> : null}
                </div>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <CommitGraph />
    </div>
  );
}
