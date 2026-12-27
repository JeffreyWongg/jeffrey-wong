import { contact, footer } from "../lib/content";
import { getVisits } from "../lib/visits";

/** The small line at the bottom of every page. */
export default async function Foot() {
  const visits = await getVisits();
  return (
    <footer className="foot">
      <a href={`mailto:${contact.emails[0].address}`}>{contact.emails[0].address}</a>
      {visits ? <span>{footer.visits(visits)}</span> : null}
      <span>
        {footer.mine}, {footer.updated} {process.env.BUILT}
      </span>
    </footer>
  );
}
