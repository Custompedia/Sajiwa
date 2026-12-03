"use client";

import Link from "next/link";
import { useState } from "react";
import { useMoodboard } from "@/lib/moodboard";
import { SaveIcon } from "@/components/moodboard/SaveIcon";

type Action = { href: string; label: string };

type Props = {
  slug: string;
  labels: {
    save: string;
    saved: string;
    /** "Saved. Your moodboard now holds {count}." */
    savedStatus: string;
    removedStatus: string;
    viewMoodboard: string;
    /** "{n} pieces" / "1 piece", for {count}. */
    count: string;
    countOne: string;
  };
  moodboardHref: string;
  /** Ask on WhatsApp: the secondary button. */
  ask: Action;
  /** Request a sample, book a visit: text links. */
  more: Action[];
};

/**
 * The piece's actions, centred under the article, in order of weight: save
 * to the moodboard (the one filled button, black), ask on WhatsApp
 * (outlined), then a sample request and a visit as links. Saving answers at
 * once: the button turns terracotta, a status line confirms it with the new
 * total and a link to the moodboard, and the floating moodboard button
 * updates through the shared store.
 */
export function ProductActions({ slug, labels, moodboardHref, ask, more }: Props) {
  const { slugs, has, toggle } = useMoodboard();
  const saved = has(slug);
  // only after a click here: a piece saved on an earlier visit shows the filled button, no message
  const [touched, setTouched] = useState(false);
  const count = slugs.length === 1 ? labels.countOne : labels.count.replace("{n}", String(slugs.length));

  return (
    <div className="text-center">
      <div className="flex flex-wrap items-center justify-center gap-4 max-md:flex-col max-md:items-stretch max-md:gap-3">
        <button
          type="button"
          onClick={() => {
            toggle(slug);
            setTouched(true);
          }}
          aria-pressed={saved}
          className={`btn cursor-pointer justify-between gap-6 border-transparent pr-5 pl-6 text-cream focus-visible:outline-charcoal ${
            saved ? "bg-terracotta hover:bg-charcoal" : "bg-charcoal hover:bg-terracotta"
          }`}
        >
          {saved ? labels.saved : labels.save}
          <SaveIcon filled={saved} className="h-4 w-3.5" />
        </button>
        <a href={ask.href} target="_blank" rel="noopener noreferrer" className="btn btn-dark justify-between">
          {ask.label}
          <svg viewBox="0 0 25 10" fill="none" aria-hidden>
            <path d="M0.5 5H24.5" stroke="currentColor" strokeLinecap="round" />
            <path d="M19.5 0.5L24.5 5L19.5 9.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="bevel" />
          </svg>
        </a>
      </div>

      <p aria-live="polite" className="small mt-5 min-h-[1.5em] text-ink/70 max-md:mt-4">
        {touched &&
          (saved ? (
            <>
              {labels.savedStatus.replace("{count}", count)}{" "}
              <Link href={moodboardHref} className="whitespace-nowrap text-terracotta underline underline-offset-4 transition-colors hover:text-ink">
                {labels.viewMoodboard}
              </Link>
            </>
          ) : (
            labels.removedStatus
          ))}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-x-10 gap-y-6 max-md:mt-3">
        {more.map((m) => (
          <a key={m.label} href={m.href} target="_blank" rel="noopener noreferrer" className="link text-terracotta">
            {m.label}
          </a>
        ))}
      </div>
    </div>
  );
}
