import type { MetadataRoute } from "next";
import { experience, pages, pathTo, site, work } from "./lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...Object.keys(pages).map((page) => `/${page}`), ...[...work, ...experience].map((entry) => pathTo(entry.slug))];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
