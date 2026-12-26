import CourtLines from "./CourtLines";
import EscBack from "./EscBack";
import Foot from "./Foot";
import ResumePop from "./ResumePop";
import Stage from "./Stage";
import Tabs from "./Tabs";
import Top from "./Top";
import type { SceneName } from "../lib/scenes";

/** The frame around a page of its own: the front page without its story and chat. */
export default function Solo({ scene, children }: { scene: SceneName; children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <CourtLines />
      <div className="column">
        <Top away />
        <main id="main" tabIndex={-1}>
          <Stage only={scene} />
          {children}
        </main>
        <Foot />
      </div>
      <Tabs away />
      <ResumePop />
      <EscBack />
    </>
  );
}
