import type { Metadata } from "next";
import { site } from "./content";

/** What search engines and link previews say about one page. */
export function describe(path: string, { title, description }: { title: string; description: string }): Metadata {
  const full = `${title}, ${site.name}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, title: full, description },
    twitter: { card: "summary_large_image", title: full, description },
  };
}
