import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { BrandMark } from "./BrandMark";
import { ChapterRail } from "./ChapterRail";
import type { LightboxLabels } from "./Lightbox";
import { PhotoButton, ProjectPhotos } from "./ProjectPhotos";
import { ProjectCard, type ProjectCardData } from "./ProjectCard";
import { ProjectsBrandsMotion } from "./ProjectsBrands.motion";

/**
 * How a chapter sets out its projects, chosen per brand on the page:
 * feature  the lead full width and wide, the rest in a row under it
 * tower    a tall lead, the rest stepping up beside it
 * mosaic   a tall lead, held in view, beside a grid of the rest
 * split    a lead beside the rest stacked
 * ledger   compact rows with a thumbnail, for many small projects
 */
export type ChapterLayout = "feature" | "tower" | "mosaic" | "split" | "ledger";

export type BrandChapter = {
  id: string;
  name: string;
  category: string;
  line: string;
  /** The brand on /materials. */
  href: string;
  /** "4 projects" */
  count: string;
  layout: ChapterLayout;
  projects: (ProjectCardData & { capacity?: number })[];
  /** The brand's finished work that belongs to no named project, with each photo's width / height ratio. */
  more?: { label: string; photos: { src: string; alt: string; ratio: number }[]; labels: LightboxLabels & { enlarge: string } };
};

type Props = {
  /** Name of the rail ("Brands"). */
  rail: string;
  /** The brand link's label ("View the brand"). */
  brandLabel: string;
  chapters: BrandChapter[];
};

type Tone = "dark" | "light" | "accent";

/** Per-surface colours (globals.css): black and terracotta carry cream, cream carries ink. */
const TONE = {
  dark: { bg: "bg-charcoal text-cream", label: "text-taupe", accent: "text-terracotta-light", muted: "text-cream/75" },
  light: { bg: "bg-cream text-ink", label: "text-taupe-dark", accent: "text-terracotta", muted: "text-ink/70" },
  accent: { bg: "bg-terracotta text-cream", label: "text-cream", accent: "text-cream", muted: "text-cream" },
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Black and cream in turn; the ledger, the compact chapter, sits on terracotta. */
export const chapterTone = (c: BrandChapter, i: number): Tone => (c.layout === "ledger" ? "accent" : i % 2 ? "light" : "dark");

/**
 * The projects told brand by brand, one chapter each, in the order of the
 * opening's index. Every chapter opens the same way (number and count, the
 * brand's name set large, its material, a line on what its projects show and
 * a link to the brand), then sets out its projects in a layout of its own so
 * the brands read apart; a brand's unnamed finished work follows as photos
 * that open large. A slim rail on the left edge (desktop) marks the brand
 * you are in and jumps between them. Phones: the lead project, then the
 * others in a row to swipe through.
 */
export function ProjectsBrands({ rail, brandLabel, chapters }: Props) {
  return (
    <ProjectsBrandsMotion id="brands" className="relative">
      <h2 className="sr-only">{rail}</h2>
      <ChapterRail label={rail} prefix="brand" items={chapters.map(({ id, name }) => ({ id, name }))} />
      {chapters.map((c, i) => {
        const tone = chapterTone(c, i);
        const t = TONE[tone];
        return (
          <section
            key={c.id}
            id={`brand-${c.id}`}
            aria-labelledby={`brand-${c.id}-name`}
            data-tone={tone === "light" ? "light" : "dark"}
            className={`pb-chapter relative scroll-mt-0 py-40 max-lg:py-28 max-md:py-20 ${t.bg}`}
          >
            <div className="wrapper">
              <header className="grid grid-cols-12 items-end gap-x-10 gap-y-10 max-lg:grid-cols-1 max-md:gap-y-7">
                <div className="col-span-7 max-lg:col-span-1">
                  <p className={`pb-count small uppercase tabular-nums ${t.label}`}>
                    {pad(i + 1)} / {pad(chapters.length)} · {c.count}
                  </p>
                  <h3
                    id={`brand-${c.id}-name`}
                    className="pb-name mt-6 font-heading text-[length:clamp(3.75rem,8.6vw,10rem)] leading-[0.95] font-light tracking-[-0.02em] max-md:mt-4 max-md:text-[length:clamp(3rem,15vw,4.5rem)]"
                  >
                    <BrandMark name={c.name} />
                  </h3>
                </div>
                <div className="col-span-5 pb-4 max-lg:col-span-1 max-lg:pb-0">
                  <p className={`pb-fade kicker ${t.accent}`}>{c.category}</p>
                  <p className={`pb-line mt-5 max-w-[30rem] font-heading text-[clamp(1.25rem,1.6vw,1.625rem)] leading-[1.4] font-light ${t.muted}`}>{c.line}</p>
                  <Link href={c.href} className={`pb-fade link mt-8 inline-block ${t.accent}`}>
                    <span className="sr-only">{c.name}: </span>
                    {brandLabel}
                  </Link>
                </div>
              </header>
              <div className="mt-24 max-lg:mt-16 max-md:mt-12">
                <Projects chapter={c} tone={tone} />
              </div>
              {c.more && <More more={c.more} tone={tone} />}
            </div>
          </section>
        );
      })}
    </ProjectsBrandsMotion>
  );
}

/** Phones: the cards after the lead sit in a row to swipe through. */
const SWIPE = "max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]";
const SWIPE_CARD = "max-md:w-[72vw] max-md:shrink-0 max-md:snap-start max-md:scroll-ml-5";
const SWIPE_FRAME = "max-md:aspect-[4/5]";

function Projects({ chapter, tone }: { chapter: BrandChapter; tone: Tone }) {
  const [lead, ...rest] = chapter.projects;
  const cardTone = tone === "light" ? "light" : "dark";
  const card = (p: ProjectCardData, frame: string, sizes: string, extra: { lead?: boolean; depth?: number; className?: string } = {}) => (
    <ProjectCard key={p.href} {...p} tone={cardTone} frame={frame} sizes={sizes} {...extra} />
  );

  switch (chapter.layout) {
    case "ledger":
      return <Ledger projects={chapter.projects} />;

    case "tower":
      return (
        <div className="grid grid-cols-12 items-end gap-x-8 max-lg:grid-cols-1 max-lg:gap-y-14 max-md:gap-y-10">
          {card(lead, "aspect-[4/5] max-lg:aspect-[4/3] max-md:aspect-[4/5]", "(max-width: 1023px) 100vw, 40vw", { lead: true, className: "col-span-5 max-lg:col-span-1" })}
          <div className={`col-span-7 grid grid-cols-3 items-end gap-x-6 max-lg:col-span-1 ${SWIPE}`}>
            {rest.map((p, k) =>
              // each steps up from the one before it, and drifts a little more as the chapter passes
              card(p, `aspect-[3/4] ${SWIPE_FRAME}`, "(max-width: 767px) 72vw, (max-width: 1023px) 32vw, 18vw", {
                depth: k + 1,
                className: `${SWIPE_CARD} ${["", "lg:mb-14", "lg:mb-28"][k % 3]}`,
              }),
            )}
          </div>
        </div>
      );

    case "mosaic":
      return (
        <div className="grid grid-cols-12 items-start gap-x-8 max-lg:grid-cols-1 max-lg:gap-y-14 max-md:gap-y-10">
          {/* the lead stays in view beside a grid taller than itself, instead of leaving an empty column under it */}
          {card(lead, "aspect-[4/5] lg:max-h-[calc(100svh-15rem)] max-lg:aspect-[4/3] max-md:aspect-[4/5]", "(max-width: 1023px) 100vw, 48vw", {
            lead: true,
            className: "col-span-6 lg:sticky lg:top-28 max-lg:col-span-1",
          })}
          <div className={`col-span-6 grid grid-cols-2 gap-x-6 gap-y-12 max-lg:col-span-1 ${SWIPE}`}>
            {rest.map((p) => card(p, `aspect-[4/5] max-lg:aspect-[5/4] ${SWIPE_FRAME}`, "(max-width: 767px) 72vw, (max-width: 1023px) 48vw, 24vw", { className: SWIPE_CARD }))}
          </div>
        </div>
      );

    case "split":
      return (
        <div className="grid grid-cols-12 gap-x-8 max-lg:grid-cols-1 max-lg:gap-y-14 max-md:gap-y-10">
          {card(lead, "flex-1 min-h-[24rem] max-lg:aspect-[4/3] max-lg:flex-none max-lg:min-h-0 max-md:aspect-[4/5]", "(max-width: 1023px) 100vw, 58vw", {
            lead: true,
            className: "col-span-7 max-lg:col-span-1",
          })}
          <div className={`col-span-5 flex flex-col gap-12 max-lg:col-span-1 max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6 max-md:flex-row ${SWIPE}`}>
            {rest.map((p) => card(p, `aspect-[3/2] ${SWIPE_FRAME}`, "(max-width: 767px) 72vw, (max-width: 1023px) 48vw, 40vw", { className: SWIPE_CARD }))}
          </div>
        </div>
      );

    default:
      return (
        <div>
          {card(lead, "aspect-[21/9] max-h-[78svh] max-lg:aspect-[16/10] max-md:aspect-[4/5]", "(max-width: 1023px) 100vw, 92vw", { lead: true })}
          {rest.length > 0 && (
            <div className={`mt-16 grid gap-x-8 gap-y-14 max-md:mt-10 md:grid-cols-2 ${rest.length > 2 ? "lg:grid-cols-3" : ""} ${SWIPE}`}>
              {rest.map((p) => card(p, `aspect-[3/2] ${SWIPE_FRAME}`, "(max-width: 767px) 72vw, 46vw", { className: SWIPE_CARD }))}
            </div>
          )}
        </div>
      );
  }
}

/**
 * Many small projects as rows on terracotta: a thumbnail, the name, where
 * (when known), and the size in litres set large. Each row is one link.
 */
function Ledger({ projects }: { projects: BrandChapter["projects"] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2 2xl:grid-cols-3">
      {projects.map((p) => (
        <li key={p.href} className="pb-row -mt-px border-y border-cream/25">
          <Link href={p.href} className="group flex items-center gap-5 py-6 focus-visible:outline-offset-2 focus-visible:outline-cream max-md:gap-4 max-md:py-5">
            <span className="size-24 shrink-0 overflow-hidden rounded-xl bg-cream/10 max-md:size-20">
              <Img
                sizes="96px"
                src={p.image.src}
                alt=""
                style={p.image.position ? { objectPosition: p.image.position } : undefined}
                className="pc-img h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-110"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[1.5rem] leading-[1.15] max-md:text-[1.375rem]">
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 ease-(--ease-sajiwa) group-hover:bg-[length:100%_1px]">
                  {p.name}
                </span>
              </span>
              {p.place && <span className="small mt-1.5 block uppercase">{p.place}</span>}
            </span>
            {p.capacity !== undefined && (
              <span className="shrink-0 font-heading text-[2.5rem] leading-none font-light tabular-nums max-md:text-[2rem]">
                {p.capacity}
                <span className="small ml-1 align-baseline">L</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Where a new row starts when `n` photos are shared out evenly over rows of at most `max` (7 → 4 + 3). */
function rowStarts(n: number, max: number) {
  const rows = Math.ceil(n / max);
  const starts = new Set<number>();
  for (let r = 1, at = 0; r < rows; r++) starts.add((at += Math.floor(n / rows) + (r <= n % rows ? 1 : 0)));
  return starts;
}

/**
 * Photos of a brand's finished work outside its named projects, in justified
 * rows: every photo keeps its proportions and each row fills the width at one
 * height. From tablet up the photos are shared evenly over the rows, so no
 * photo is left alone on the last one; phones wrap them freely (a spacer
 * keeps the last row from stretching). Each opens large; they are not links.
 */
function More({ more, tone }: { more: NonNullable<BrandChapter["more"]>; tone: Tone }) {
  const t = TONE[tone];
  const breaks = rowStarts(more.photos.length, 4);
  return (
    <div className="mt-24 max-lg:mt-16 max-md:mt-12">
      <p className={`pb-more small flex items-baseline justify-between gap-6 border-b pb-4 uppercase ${t.label} ${tone === "light" ? "border-taupe/30" : "border-cream/15"}`}>
        {more.label}
        <span className="tabular-nums">{pad(more.photos.length)}</span>
      </p>
      <ProjectPhotos photos={more.photos} labels={more.labels}>
        <ul aria-label={more.label} className="mt-8 flex flex-wrap gap-x-4 max-md:gap-2.5">
          {more.photos.map((p, i) => (
            <Fragment key={p.src}>
              {/* a zero-height full-width item ends the row; its height is the gap between rows */}
              {breaks.has(i) && <li aria-hidden className="h-4 basis-full max-md:hidden" />}
              <li
                style={{ "--r": p.ratio } as CSSProperties}
                className="pb-shot relative aspect-[var(--r)] grow-[var(--r)] basis-0 overflow-hidden rounded-[1.125rem] bg-cream/5 max-md:basis-[calc(var(--r)*9rem)] max-md:rounded-xl"
              >
                <PhotoButton index={i} className="h-full w-full">
                  <Img sizes="(max-width: 767px) 60vw, 30vw" src={p.src} alt={p.alt} className="pc-img h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) hover:scale-[1.04]" />
                </PhotoButton>
              </li>
            </Fragment>
          ))}
          <li aria-hidden className="grow-[6] md:hidden" />
        </ul>
      </ProjectPhotos>
    </div>
  );
}
