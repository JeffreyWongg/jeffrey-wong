"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { resume } from "../lib/content";
import CopyButton from "./CopyButton";
import Icon from "./Icon";
import Stage from "./Stage";

/** Every resume link on the page opens this pop-up. Without JavaScript they open the PDF. */
export default function ResumePop() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target instanceof Element)) return;
      const link = e.target.closest(`a[href="${resume.file}"]`);
      if (!link || link.closest("dialog")) return;
      e.preventDefault();
      if (ref.current?.open) return;
      // it gets a place in the browser's history, on the same address, so "back" closes it and leaves the page alone
      history.pushState({ ...history.state, resume: true }, "");
      ref.current?.showModal();
    };
    // "back" closes it, "forward" opens it again, and so does a reload while it's open
    const follow = () => {
      const pop = ref.current;
      if (!pop || pop.open === !!history.state?.resume) return;
      if (pop.open) pop.close();
      else pop.showModal();
    };
    follow();
    document.addEventListener("click", open);
    addEventListener("popstate", follow);
    return () => {
      document.removeEventListener("click", open);
      removeEventListener("popstate", follow);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="pop"
      aria-label={resume.title}
      onClose={() => {
        if (history.state?.resume) history.back(); // closed here, so its place in the history goes too
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <header>
        <h2>{resume.title}</h2>
        <button type="button" className="shut act" onClick={() => ref.current?.close()}>
          close
        </button>
      </header>
      <Stage only="printer" />
      <div className="bar">
        <a href={resume.file} download={resume.saveAs} className="name">
          <Icon name="paper" />
          download
        </a>
        <CopyButton text={resume.file} name="resume link" label="copy link" />
        <a href={resume.file} target="_blank" rel="noopener noreferrer" className="name">
          <Icon name="next" />
          open pdf
        </a>
      </div>
      <p className="taps hint">{resume.hint}</p>
      <a href={resume.file} target="_blank" rel="noopener noreferrer" className="sheet">
        <Image src={resume.image} alt={resume.alt} width={1445} height={1870} sizes="(max-width: 860px) 100vw, 820px" />
      </a>
    </dialog>
  );
}
