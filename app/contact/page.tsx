import { Contact } from "../components/Panels";
import Solo from "../components/Solo";
import { pages } from "../lib/content";
import { meta } from "../lib/meta";

export const metadata = meta({ name: "contact", line: pages.contact, path: "/contact" });

export default function Page() {
  return (
    <Solo name="contact" scene="mail">
      <Contact solo />
    </Solo>
  );
}
