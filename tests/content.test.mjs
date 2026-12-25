// Catches broken links, missing pictures and leftover placeholders in content.ts.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as content from "../app/lib/content.ts";

const source = readFileSync(new URL("../app/lib/content.ts", import.meta.url), "utf8");
const entries = [...content.projects, ...content.experience, content.paper];
const pages = new Set([...Object.keys(content.pages).map((page) => `/${page}`), ...entries.map((entry) => content.pathTo(entry.slug))]);

test("every inside link opens a real page", () => {
  for (const [, path] of source.matchAll(/href: "(\/[^".]*)"/g)) assert.ok(pages.has(path), path);
  for (const [, row] of source.matchAll(/href: "#([^"]*)"/g)) assert.ok(content.story.some((group) => group.label === row), row);
});
test("page names are unique", () => assert.equal(pages.size, entries.length + 3));
test("every file it points to exists", () => {
  for (const [, path] of source.matchAll(/"(\/[\w-]+(?:\/[\w-]+)*\.\w+)"/g)) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
});
test("outside links use https", () => assert.doesNotMatch(source, /href: "http:/));
test("no placeholders or em dashes", () => assert.doesNotMatch(source, /\[TODO|lorem|—/i));
test("chat answers point at rows that exist", () => {
  const rows = new Set([...content.story.map((group) => group.label), "hoop"]);
  for (const topic of content.chat.topics) if (topic.at) assert.ok(rows.has(topic.at), topic.at);
});
test("pictures are described", () => {
  for (const entry of entries) if (entry.image) assert.ok(entry.image.alt.length > 20, entry.slug);
});
test("no live demo links on projects", () => {
  for (const entry of content.projects) for (const link of entry.links) assert.match(link.href, /^https:\/\/(github\.com|devpost\.com|www\.youtube\.com)\//, link.href);
});
test("one email address", () => assert.deepEqual([...new Set(source.match(/[\w.]+@[\w.]+\.\w+/g))], [content.contact.email]));
test("every page has a link preview picture", () => {
  const seo = readFileSync(new URL("../app/lib/seo.ts", import.meta.url), "utf8");
  assert.equal(seo.match(/images: \[picture\]/g)?.length, 2);
  assert.ok(existsSync(new URL("../app/opengraph-image.png", import.meta.url)));
});
