import type { Metadata } from "next";
import { site } from "./content";

type Preview = { url: string; width: number; height: number; alt: string };
const cover: Preview = { url: "/opengraph-image.png", width: 1200, height: 630, alt: site.title };

/** What search engines and link previews show for a page of its own. A page's openGraph replaces the layout's, so the
 * picture has to be named here or it goes missing. */
export function meta({ name, line, description = line, path, image = cover, type = "website" }: { name: string; line: string; description?: string; path: string; image?: Preview; type?: "website" | "article" }): Metadata {
  const title = `${name}, ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, siteName: site.name, title, description: line, images: [image] },
    twitter: { card: "summary_large_image", title, description: line, images: [image] },
  };
}
