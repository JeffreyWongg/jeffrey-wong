import Chat from "./Chat";
import CourtLines from "./CourtLines";
import EscBack from "./EscBack";
import Foot from "./Foot";
import Glide from "./Glide";
import ResumePop from "./ResumePop";
import Stage from "./Stage";
import Tabs from "./Tabs";
import Top from "./Top";
import type { SceneName } from "../lib/scenes";

/** The frame around a page of its own: the front page without its story. `name` is which page it is. */
export default function Solo({ scene, name, children }: { scene: SceneName; name: string; children: React.ReactNode }) {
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
          <Chat away={name} />
        </main>
        <Foot />
      </div>
      <Tabs away />
      <ResumePop />
      <Glide />
      <EscBack />
    </>
  );
}
