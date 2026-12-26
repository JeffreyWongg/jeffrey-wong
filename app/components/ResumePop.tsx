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
      ref.current?.showModal();
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  return (
    <dialog
      ref={ref}
      className="pop"
      aria-label={resume.title}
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
