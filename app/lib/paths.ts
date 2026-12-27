import { entries } from "./content";

/** Inside the front page, links open other panels. On a page of its own (`solo`), they lead to other pages. */
export const to = (hash: string, solo?: boolean) => {
  if (!solo || !hash.startsWith("#")) return hash;
  return entries.some((e) => hash === `#${e.slug}`) ? `/work/${hash.slice(1)}` : `/${hash.slice(1)}`;
};
