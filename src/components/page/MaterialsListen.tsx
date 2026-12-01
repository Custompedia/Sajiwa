"use client";

import { useRef, useState } from "react";

type Props = { src: string; label: string; pauseLabel: string };

/**
 * "Listen to its story": one button that plays or pauses the narration. The
 * file only downloads on the first tap (preload="none").
 */
export function MaterialsListen({ src, label, pauseLabel }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const a = audio.current!;
    if (a.paused) void a.play();
    else a.pause();
  };

  return (
    <div>
      <button type="button" onClick={toggle} className="btn btn-dark cursor-pointer gap-4 pl-4">
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-terracotta text-cream">
          <svg viewBox="0 0 12 12" className="size-3" fill="currentColor">
            {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M3 1l8 5-8 5z" />}
          </svg>
        </span>
        {playing ? pauseLabel : label}
      </button>
      <audio ref={audio} src={src} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </div>
  );
}
