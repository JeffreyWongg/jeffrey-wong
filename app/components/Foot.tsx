import { footer } from "../lib/content";
import { getVisits } from "../lib/visits";

/** The small line at the bottom of every page. */
export default async function Foot() {
  const visits = await getVisits();
  return (
    <footer className="foot">
      <span>{footer.mine}</span>
      {visits ? <span>{footer.visits(visits)}</span> : null}
      <span>
        {footer.updated} {process.env.BUILT}
      </span>
    </footer>
  );
}
