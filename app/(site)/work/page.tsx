import { Work } from "../../components/Panels";
import { pages } from "../../lib/content";
import { describe } from "../../lib/seo";

export const metadata = describe("/work", pages.work);

export default function Page() {
  return <Work />;
}
