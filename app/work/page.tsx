import { Work } from "../components/Panels";
import Solo from "../components/Solo";
import { pages } from "../lib/content";
import { meta } from "../lib/meta";

export const metadata = meta({ name: "Work", line: pages.work, path: "/work" });

export default function Page() {
  return (
    <Solo scene="city">
      <Work solo />
    </Solo>
  );
}
