import { Contact } from "../../components/Panels";
import { pages } from "../../lib/content";
import { describe } from "../../lib/seo";

export const metadata = describe("/contact", pages.contact);

export default function Page() {
  return <Contact />;
}
