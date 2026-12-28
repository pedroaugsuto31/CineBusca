"use client";

import { useRef, useState } from "react";
import type { Trailer } from "@/lib/tmdb-types";
import { CloseIcon, PlayIcon } from "./icons";

export function TrailerButton({ trailer }: { trailer: Trailer }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function show() {
    setOpen(true);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button type="button" onClick={show} className="btn-primary">
        <PlayIcon />
        Assistir trailer
      </button>
      <dialog
        ref={dialogRef}
        aria-label={trailer.name}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[min(60rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <p className="truncate text-sm font-medium">{trailer.name}</p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-fg"
            aria-label="Fechar trailer"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="aspect-video bg-black">
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
              title={trailer.name}
              className="size-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
        </div>
      </dialog>
    </>
  );
}
