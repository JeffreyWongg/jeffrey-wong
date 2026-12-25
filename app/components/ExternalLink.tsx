import type { Link } from "../lib/content";

export default function ExternalLink({ label, href }: Link) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:decoration-accent">
      {label}
    </a>
  );
}
