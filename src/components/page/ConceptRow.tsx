"use client";

import { useId, useState } from "react";

type Props = {
  index: number;
  title: string;
  points: string[];
  more: string;
  less: string;
};

/**
 * One ledger row of the About concept: number, pillar name, and its two points
 * behind a More / Less toggle that opens the panel to its natural height.
 */
export function ConceptRow({ index, title, points, more, less }: Props) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const num = String(index + 1).padStart(2, "0");

  return (
    <li className="cr-row group relative">
      <span aria-hidden className="cr-rule absolute top-0 left-0 h-px w-full origin-left bg-cream/25" />
      <div className="grid grid-cols-[4rem_1fr_auto] items-baseline gap-x-6 py-8 max-md:grid-cols-[2.5rem_1fr] max-md:gap-x-3 max-md:py-6">
        <span className="cr-fade small tabular-nums">{num}</span>
        <h3 className="cr-title heading-2 font-light transition-transform duration-700 ease-sajiwa group-hover:translate-x-3">{title}</h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen((o) => !o)}
          className="cr-fade link flex items-center gap-3 self-center whitespace-nowrap max-md:col-start-2 max-md:mt-4 max-md:justify-self-start"
        >
          {open ? less : more}
          <span className="sr-only">: {title}</span>
          <svg viewBox="0 0 10 10" className={`h-2.5 w-2.5 transition-transform duration-500 ease-sajiwa ${open ? "rotate-45" : ""}`} aria-hidden>
            <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      <div
        id={panel}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-500 ease-sajiwa ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <ul className={`grid grid-cols-2 gap-x-10 gap-y-5 pb-10 pl-[calc(4rem+1.5rem)] transition-opacity duration-500 max-md:grid-cols-1 max-md:pb-8 max-md:pl-[calc(2.5rem+0.75rem)] ${open ? "opacity-100" : "opacity-0"}`}>
            {points.map((p) => (
              <li key={p} className="paragraph">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
