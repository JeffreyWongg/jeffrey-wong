import type { MetadataRoute } from "next";
import { entries, pages, site } from "./lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...Object.keys(pages).map((page) => `/${page}`), ...entries.map((entry) => `/work/${entry.slug}`)];
  return paths.map((path) => ({ url: site.url + path }));
}
