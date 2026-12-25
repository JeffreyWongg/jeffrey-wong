import { site } from "../lib/content";

export default function Footer() {
  return (
    <footer className="mx-auto max-w-[760px] border-t border-line px-5 py-8 text-sm text-muted">
      {site.name}
    </footer>
  );
}
