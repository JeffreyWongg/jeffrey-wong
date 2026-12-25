import Contact from "./sections/Contact";
import Experience from "./sections/Experience";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import Research from "./sections/Research";
import TopBar from "./sections/TopBar";
import Work from "./sections/Work";

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <span id="top" />
      <TopBar />
      <main id="main" tabIndex={-1} className="mx-auto max-w-[760px] px-5">
        <Hero />
        <Work />
        <Experience />
        <Research />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
