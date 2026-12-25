import type { Metadata } from "next";
import CourtLines from "../../components/CourtLines";
import { Detail } from "../../components/Panels";
import ResumePop from "../../components/ResumePop";
import Stage from "../../components/Stage";
import Tabs from "../../components/Tabs";
import Top from "../../components/Top";
import { entries, site } from "../../lib/content";

/** A page for each project and job, so it can be shared, searched for and previewed. The front page opens the same
 * things in place, without loading anything. */
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => entries.map((entry) => ({ slug: entry.slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const entry = entries.find((e) => e.slug === slug);
  if (!entry) throw new Error(`No page for ${slug}`);
  return entry;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await find(params);
  const title = `${entry.name}, ${site.name}`;
  const url = `/work/${entry.slug}`;
  const image = entry.image ? { url: `/work/share/${entry.slug}.jpg`, width: 1200, height: 630, alt: entry.image.alt } : { url: "/opengraph-image.png", width: 1200, height: 630, alt: site.title };
  return {
    title,
    description: entry.description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: site.name, title, description: entry.oneLiner, images: [image] },
    twitter: { card: "summary_large_image", title, description: entry.oneLiner, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  const entry = await find(params);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <CourtLines />
      <div className="column">
        <Top away />
        <main id="main" tabIndex={-1}>
          <Stage only={entry.scene} />
          <Detail entry={entry} solo />
        </main>
      </div>
      <Tabs away />
      <ResumePop />
    </>
  );
}
