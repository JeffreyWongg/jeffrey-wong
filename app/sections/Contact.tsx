import ExternalLink from "../components/ExternalLink";
import Section from "../components/Section";
import { contact } from "../lib/content";

export default function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="text-xl">{contact.line}</p>
      <a href={`mailto:${contact.email}`} className="mt-2 inline-flex min-h-11 items-center break-all underline underline-offset-4 hover:decoration-accent">
        {contact.email}
      </a>
      <div className="flex gap-5">
        {contact.links.map((link) => (
          <ExternalLink key={link.href} {...link} />
        ))}
      </div>
      {contact.missing.map((item) => (
        <p key={item} className="text-muted">
          {item}
        </p>
      ))}
    </Section>
  );
}
