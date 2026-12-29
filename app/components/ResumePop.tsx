"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { resume } from "../lib/content";
import { capture, hold, morph, ready, release } from "../lib/morph";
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
      const pop = ref.current;
      if (!pop || pop.open) return;
      const root = document.documentElement;
      const page = ready() ? capture(document.querySelectorAll(".column, .tabs")) : null;
      pop.showModal();
      if (!page) return;
      // the page folds itself into the paper
      const box = link.getBoundingClientRect();
      root.dataset.paper = "on";
      hold(page);
      const image = pop.querySelector("img");
      if (image) image.loading = "eager";
      void Promise.race([image?.decode().catch(() => {}), new Promise((done) => setTimeout(done, 350))]).then(() => {
        const sheet = pop.open ? capture([pop]) : null;
        const show = () => {
          if (pop.open) root.dataset.paper = "open";
          else delete root.dataset.paper;
        };
        if (sheet) morph(page, sheet, { x: box.left, y: box.top }, [], show);
        else {
          release();
          show();
        }
      });
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  const shut = () => {
    const pop = ref.current;
    const root = document.documentElement;
    const sheet = pop && root.dataset.paper && ready() ? capture([pop]) : null;
    pop?.close();
    if (!sheet) return void delete root.dataset.paper;
    // and unfolds again
    const page = capture(document.querySelectorAll(".column, .tabs"));
    const show = () => delete root.dataset.paper;
    if (page) morph(sheet, page, { x: innerWidth / 2, y: innerHeight / 2 }, [], show);
    else show();
  };

  return (
    <dialog
      ref={ref}
      className="pop"
      aria-label={resume.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) shut();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        shut();
      }}
    >
      <header>
        <h2>{resume.title}</h2>
        <button type="button" className="shut act" onClick={shut}>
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
