import type { Metadata } from "next";
import { site } from "./content";

const picture = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Jeffrey Wong's name beside a pixel basketball stadium" };

/**
 * What search engines and link previews say about one page. Pages with their own opengraph-image file pass
 * `ownPicture`, because a picture named here would win over it.
 */
export function describe(path: string, { title, description, ownPicture }: { title: string; description: string; ownPicture?: true }): Metadata {
  const images = ownPicture ? undefined : [picture];
  const full = `${title}, ${site.name}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, title: full, description, ...(images && { images }) },
    twitter: { card: "summary_large_image", title: full, description, ...(images && { images }) },
  };
}
