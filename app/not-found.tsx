import CourtLines from "./components/CourtLines";
import Foot from "./components/Foot";
import ResumePop from "./components/ResumePop";
import Stage from "./components/Stage";
import Tabs from "./components/Tabs";
import Top from "./components/Top";
import { lostPage } from "./lib/content";
import { titled } from "./lib/meta";

export const metadata = { title: titled(lostPage.title) };

export default function NotFound() {
  return (
    <>
      <CourtLines />
      <div className="column">
        <Top away />
        <main className="lost">
          <Stage only="airball" />
          <h2>{lostPage.title}</h2>
          <p>{lostPage.line}</p>
          <div className="links">
            {/* a full page load, so the home page starts fresh */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="name">
              {lostPage.back}
            </a>
          </div>
        </main>
        <Foot />
      </div>
      <Tabs away alone />
      <ResumePop />
    </>
  );
}
