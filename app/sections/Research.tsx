import Section from "../components/Section";
import { research } from "../lib/content";

export default function Research() {
  return (
    <Section id="research" title="Research">
      <h3 className="text-xl font-medium">{research.title}</h3>
      <p className="text-sm text-muted">
        {research.role} · {research.venue}
      </p>
      <p className="mt-2 text-muted">{research.summary}</p>
      <p className="mt-2">{research.link}</p>
    </Section>
  );
}
