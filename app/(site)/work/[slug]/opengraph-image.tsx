import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { experience, site, work } from "../../../lib/content";

export const alt = "A project or job on Jeffrey Wong's portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture a link preview shows: the page's name, what it is, and whose it is. */
export default async function Preview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = [...work, ...experience].find((item) => item.slug === slug);
  const pixel = await readFile(join(process.cwd(), "app/fonts/jersey-10.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#f1f3f6", color: "#12151c", fontFamily: "pixel" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: (entry?.name.length ?? 0) > 30 ? 92 : 136, lineHeight: 0.9 }}>{entry?.name ?? site.name}</div>
          <div style={{ marginTop: 36, fontSize: 54, lineHeight: 1.05, color: "#454b59" }}>{entry?.oneLiner ?? site.description}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 52 }}>
          <div style={{ width: 34, height: 34, marginRight: 24, background: "#c63f0a" }} />
          {site.name}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "pixel", data: pixel }] },
  );
}
