import Link from "next/link";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import type { Loop } from "@/lib/projects";
import { LoopVideo } from "./LoopVideo";

export type ProjectCardData = {
  href: string;
  name: string;
  /** What the brand did there, e.g. "Backlit stone lift core". */
  scope: string;
  place?: string;
  image: { src: PhotoSrc; position?: string };
  /** The project's loop, previewed over the photo while the card is hovered. */
  loop?: Loop;
};

type Props = ProjectCardData & {
  /** Black or white surface (globals.css per-surface rules). */
  tone: "dark" | "light";
  /** Size of the photo frame: an aspect ratio, or `flex-1` in a stretched card. */
  frame: string;
  sizes: string;
  /** The chapter's lead project: a larger name. */
  lead?: boolean;
  /** Drift speed of the frame while its chapter scrolls by (About.kit `drift`). */
  depth?: number;
  className?: string;
};

const TONE = {
  dark: { meta: "text-neutral-400", frame: "bg-white/5", focus: "focus-visible:outline-white" },
  light: { meta: "text-neutral-600", frame: "bg-neutral-100", focus: "focus-visible:outline-ink" },
};

/**
 * A finished project: its photo, name, place and what the brand did there.
 * The whole card is one link to the project's page; hovering eases the photo
 * in and plays the project's loop over it if it has one.
 */
export function ProjectCard({ href, name, scope, place, image, loop, tone, frame, sizes, lead, depth, className = "" }: Props) {
  const c = TONE[tone];
  return (
    <Link href={href} className={`pj-card group flex flex-col focus-visible:outline-offset-4 ${c.focus} ${className}`}>
      <span data-depth={depth} className={`pj-frame relative block overflow-hidden ${c.frame} ${frame}`}>
        <Img
          sizes={sizes}
          src={image.src}
          alt=""
          style={image.position ? { objectPosition: image.position } : undefined}
          className="pc-img absolute inset-0 h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.04]"
        />
        {loop && <LoopVideo loop={loop} trigger="hover" />}
      </span>
      <span
        className={`mt-5 font-heading leading-[1.1] max-md:mt-4 ${lead ? "text-[clamp(1.875rem,2.6vw,2.75rem)]" : "text-[clamp(1.5rem,1.8vw,1.875rem)]"}`}
      >
        {name}
      </span>
      <span className={`small mt-2 uppercase ${c.meta}`}>{place ? `${scope} · ${place}` : scope}</span>
    </Link>
  );
}
