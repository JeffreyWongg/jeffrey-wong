import type { Metadata } from "next";
import { Detail } from "../../components/Panels";
import Solo from "../../components/Solo";
import { entries } from "../../lib/content";
import { meta } from "../../lib/meta";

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
  const { name, oneLiner, description, slug, image } = await find(params);
  return meta({
    name,
    line: oneLiner,
    description,
    path: `/work/${slug}`,
    type: "article",
    image: image && { url: `/work/share/${slug}.jpg`, width: 1200, height: 630, alt: image.alt },
  });
}

export default async function Page({ params }: Props) {
  const entry = await find(params);
  return (
    <Solo name={entry.slug} scene={entry.scene}>
      <Detail entry={entry} solo />
    </Solo>
  );
}
