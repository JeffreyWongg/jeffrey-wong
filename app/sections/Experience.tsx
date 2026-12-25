import Section from "../components/Section";
import { experience } from "../lib/content";

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="space-y-8">
        {experience.map((role) => (
          <li key={role.org}>
            <h3 className="font-medium">
              {role.title}, {role.org}
            </h3>
            <p className="text-sm text-muted">{role.dates}</p>
            <p className="mt-2 text-muted">{role.summary}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
