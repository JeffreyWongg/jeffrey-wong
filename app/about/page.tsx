import { About } from "../components/Panels";
import Solo from "../components/Solo";
import { pages } from "../lib/content";
import { meta } from "../lib/meta";

export const metadata = meta({ name: "about", line: pages.about, path: "/about" });

export default function Page() {
  return (
    <Solo scene="campus">
      <About solo />
    </Solo>
  );
}
