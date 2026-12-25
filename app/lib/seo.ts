import type { Metadata } from "next";
import { site } from "./content";

const picture = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Jeffrey Wong's name beside a pixel basketball stadium" };

/** What search engines and link previews say about one page. A page's own opengraph-image file replaces the picture. */
export function describe(path: string, { title, description }: { title: string; description: string }): Metadata {
  const full = `${title}, ${site.name}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, title: full, description, images: [picture] },
    twitter: { card: "summary_large_image", title: full, description, images: [picture] },
  };
}
