import { notFound } from "next/navigation";
import { Detail } from "../../../components/Panels";
import { experience, pathTo, work } from "../../../lib/content";
import { describe } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

const entries = [...work, ...experience];
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return entries.find((entry) => entry.slug === slug) ?? notFound();
};

// every page is built ahead of time, and any other address is a 404
export const dynamicParams = false;
export const generateStaticParams = () => entries.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props) {
  const entry = await find(props);
  return describe(pathTo(entry.slug), { title: entry.name, description: `${entry.oneLiner} ${entry.brief ?? entry.description}`, ownPicture: true });
}

export default async function Page(props: Props) {
  return <Detail entry={await find(props)} />;
}
