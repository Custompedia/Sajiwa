"use client";

import { useMoodboard } from "@/lib/moodboard";
import { SaveIcon } from "./SaveIcon";

type Props = {
  slug: string;
  /** "Save the {name} to your moodboard" / "Remove the {name} from your moodboard", already filled in. */
  labels: { save: string; remove: string };
  /** On a white surface instead of over a photo: an ink outline in place of the dark glass. */
  onCream?: boolean;
};

/** Glass bookmark in a card's photo corner: saves or removes the piece without leaving the page. */
export function SaveToggle({ slug, labels, onCream }: Props) {
  const { has, toggle } = useMoodboard();
  const saved = has(slug);
  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={saved}
      aria-label={saved ? labels.remove : labels.save}
      className={`grid size-11 cursor-pointer place-items-center rounded-full border transition-colors duration-500 ${
        onCream
          ? `focus-visible:outline-ink ${saved ? "border-ink bg-charcoal text-white" : "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white"}`
          : `border-white/30 backdrop-blur-md focus-visible:outline-white ${saved ? "bg-white text-ink" : "bg-charcoal/45 text-white hover:bg-charcoal/70"}`
      }`}
    >
      <SaveIcon filled={saved} />
    </button>
  );
}
