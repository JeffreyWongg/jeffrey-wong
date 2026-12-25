import { About } from "../../components/Panels";
import { pages } from "../../lib/content";
import { describe } from "../../lib/seo";

export const metadata = describe("/about", pages.about);

export default function Page() {
  return <About />;
}
