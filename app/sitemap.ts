import type { MetadataRoute } from "next";
import { entries, site } from "./lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...entries.map((entry) => ({ url: `${site.url}/work/${entry.slug}` }))];
}
