// Catches broken links, missing pictures and leftover placeholders in content.ts.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as content from "../app/lib/content.ts";
import { bulbs } from "../app/lib/led.ts";

const source = readFileSync(new URL("../app/lib/content.ts", import.meta.url), "utf8");
const entries = [...content.projects, ...content.experience, content.paper];
const pages = new Set(["work", "about", "contact", ...entries.map((entry) => entry.slug)]);

test("every #link opens a real page", () => {
  for (const [, slug] of source.matchAll(/href: "#([^"]*)"/g)) assert.ok(pages.has(slug), `#${slug}`);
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
test("no demo links: the hosted demos ran on keys that expired", () => {
  for (const project of content.projects) for (const link of project.links) assert.doesNotMatch(link.href, /vercel\.app/, project.slug);
});
test("every project with a picture has one for link previews", () => {
  for (const entry of content.entries) if (entry.image) assert.ok(existsSync(new URL(`../public/work/share/${entry.slug}.jpg`, import.meta.url)), entry.slug);
});
test("rows that open a list name one that exists", () => {
  const rows = new Set(content.story.map((group) => group.label));
  for (const [, row] of source.matchAll(/\bopen: "([^"]+)", scene/g)) assert.ok(rows.has(row), row);
});
test("each [more] covers only the names on its own row, in order", () => {
  for (const group of content.story) {
    const slugs = (group.drop ?? []).filter((item) => typeof item === "string");
    if (!slugs.length) continue;
    const named = [...(group.four ?? []), ...group.lines.flat()].map((part) => part.href?.slice(1)).filter(Boolean);
    assert.deepEqual(slugs, named, group.label);
  }
});
test("the sign on the desk has a shape for every letter it uses, and fits", () => {
  for (const sign of content.chat.signs) {
    for (const letter of sign.replaceAll(" ", "")) assert.ok(bulbs(letter).lit.length, `${letter} in "${sign}"`);
    assert.ok(bulbs(sign).wide <= 88, sign);
  }
  // the captions under the photos, which have to fit a phone that's 320 wide
  for (const picture of content.entries.flatMap((e) => [e.image, e.beside]).filter(Boolean)) {
    for (const letter of picture.sign.replaceAll(" ", "")) assert.ok(bulbs(letter).lit.length, `${letter} in "${picture.sign}"`);
    assert.ok(bulbs(picture.sign).wide <= 136, picture.sign);
  }
});
