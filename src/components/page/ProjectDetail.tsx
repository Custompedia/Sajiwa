import type { CSSProperties } from "react";
import Link from "next/link";
import { Img } from "@/components/ui/Img";
import type { Loop } from "@/lib/projects";
import { BrandMark } from "./BrandMark";
import { LoopVideo } from "./LoopVideo";
import { PhotoButton, ProjectPhotos } from "./ProjectPhotos";
import { ProductCoverMotion, ProductStoryMotion } from "./MaterialsProduct.motion";
import { ProjectBrandMotion, ProjectGalleryMotion } from "./ProjectDetail.motion";

type Action = { href: string; label: string };

/** A photo with its width / height ratio (from the image manifest). */
export type DetailPhoto = { src: string; alt: string; position?: string; ratio: number };

type Props = {
  /** Projects › brand, small above the title. */
  breadcrumb: { label: string; items: Action[] };
  name: string;
  /** What the brand did there and where, under the title. */
  meta: string;
  /** The cover first. */
  photos: DetailPhoto[];
  labels: { list: string; count: string; enlarge: string; close: string; prev: string; next: string; photos: string };
  /** The project's silent loop: it opens the cover, beside its first upright photo (or photo `beside`). */
  video?: { loop: Loop; labels: { pause: string; play: string }; beside?: number };
  lede: string;
  facts: { label: string; value: string }[];
  brand: {
    kicker: string;
    items: { name: string; category: string; line: string; link: Action }[];
    /** Catalogue pieces seen in the photos. */
    used?: { label: string; items: { href: string; name: string; src: string; position?: string }[] };
  };
};

const pad = (n: number) => String(n).padStart(2, "0");
const portrait = (p: DetailPhoto) => p.ratio < 0.95;

/**
 * Photos in justified rows of one or two: in a row every photo keeps its own
 * proportions and they share one height (each grows in proportion to its
 * width / height ratio). A landscape after a pair stands alone across the
 * column, so the rhythm alternates; a last portrait joins the portraits
 * before it; a row never grows taller than the screen. Phones stack any row
 * that holds a landscape.
 */
function rowsOf<T extends { photo: DetailPhoto }>(items: T[]) {
  const rows: T[][] = [];
  let open: T[] | null = null;
  for (const item of items) {
    if (open) {
      open.push(item);
      open = null;
      continue;
    }
    const before = rows.at(-1);
    const row = [item];
    rows.push(row);
    if (portrait(item.photo) || (before && before.length === 1)) open = row;
  }
  // a portrait left over at the end joins the pair of portraits before it, rather than standing small and alone
  const [last, prev] = [rows.at(-1), rows.at(-2)];
  if (last?.length === 1 && portrait(last[0].photo) && prev?.length === 2 && prev.every((r) => portrait(r.photo))) prev.push(rows.pop()![0]);
  return rows;
}

/** A 4:5 cover frame from 768px: half of the pair, never taller than 82svh (so at most 66vh wide). */
const PORTRAIT_PAIR = "min(46vw, 66vh)";

/**
 * `sizes` of a photo that takes `share` of its row. From 768px the row is as
 * wide as the 76rem column or the page, or narrower when 82svh caps its
 * height (`sum` is the row's ratios added up). Phones stack a row that has a
 * landscape photo and keep a row of portraits side by side.
 */
const rowSizes = (share: number, sum: number, stack: boolean) =>
  `(max-width: 767px) ${stack ? 92 : Math.ceil(share * 92)}vw, calc(min(76rem, 92vw, ${Math.round(82 * sum)}vh) * ${share.toFixed(3)})`;

/**
 * One finished project as an article on one cream surface, like the product
 * pages: the brand and the centred title, then the cover large (two
 * portraits side by side when the cover is upright; the loop beside the first
 * upright photo when the project has one), the description and the facts in
 * one reading column, the other photos in justified rows, and the brand
 * behind it. Every photo opens large in one lightbox.
 */
export function ProjectDetail({ breadcrumb, name, meta, photos, labels, video, lede, facts, brand }: Props) {
  const total = photos.length;
  const [cover, second] = photos;
  const diptych = !video && portrait(cover) && second !== undefined && portrait(second);
  // the photo beside the loop (-1: the loop stands alone)
  const beside = video ? (video.beside ?? photos.findIndex(portrait)) : -1;
  // photos in the cover on desktop; phones show one frame there (the loop, or the first photo)
  const desktopCover = video ? [beside] : diptych ? [0, 1] : [0];
  const phoneCover = video ? [] : [0];
  const rest = photos
    .map((photo, index) => ({ photo, index, phoneOnly: desktopCover.includes(index) && !phoneCover.includes(index) }))
    .filter((r) => r.phoneOnly || !desktopCover.includes(r.index));
  const rows = rowsOf(rest.filter((r) => !r.phoneOnly));

  // a frame hidden on phones stays lazy, which a display: none image never fetches; eager would download it anyway
  const frame = (i: number, className: string, sizes: string, loading: "eager" | "lazy" = "eager") => (
    <div className={`pv-frame relative overflow-hidden rounded-[1.5rem] bg-cream-dark max-md:rounded-2xl ${className}`}>
      <PhotoButton index={i} className="h-full w-full">
        <Img
          sizes={sizes}
          src={photos[i].src}
          alt={photos[i].alt}
          loading={loading}
          fetchPriority={i === 0 ? "high" : undefined}
          style={photos[i].position ? { objectPosition: photos[i].position } : undefined}
          className="pg-img h-full w-full object-cover"
        />
      </PhotoButton>
    </div>
  );

  return (
    <ProjectPhotos photos={photos} labels={labels}>
      <ProductCoverMotion id="Cover" className="bg-cream pt-36 text-ink max-lg:pt-32 max-md:pt-24">
        <div className="wrapper flex flex-col items-center text-center">
          <nav aria-label={breadcrumb.label}>
            <ol className="small flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 uppercase text-taupe-dark max-md:text-[0.6875rem]">
              {breadcrumb.items.map((b, i) => (
                <li key={b.href} className="flex items-baseline gap-x-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  <Link href={b.href} className="transition-colors duration-500 hover:text-terracotta">
                    {b.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="pv-title mt-7 max-w-[18ch] font-heading text-[length:clamp(3rem,6vw,6.25rem)] leading-[1] font-light tracking-[-0.02em] text-balance max-md:mt-5 max-md:text-[length:min(2.875rem,11.5vw)]">
            {name}
          </h1>
          <p className="small mt-6 uppercase text-taupe-dark max-md:mt-4">{meta}</p>
        </div>
        <div className="wrapper mt-14 max-md:mt-9">
          {video ? (
            <div className={`mx-auto grid gap-5 ${beside < 0 ? "max-w-[calc(82svh*0.8)]" : "max-w-[calc(82svh*1.6)] grid-cols-2 max-md:max-w-none max-md:grid-cols-1"}`}>
              <div className="pv-frame relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-cream-dark max-md:rounded-2xl">
                <LoopVideo loop={video.loop} trigger="view" labels={video.labels} />
              </div>
              {beside >= 0 && frame(beside, "aspect-[4/5] max-md:hidden", PORTRAIT_PAIR, "lazy")}
            </div>
          ) : diptych ? (
            <div className="mx-auto grid max-w-[calc(82svh*1.6)] grid-cols-2 gap-5 max-md:max-w-none max-md:grid-cols-1">
              {frame(0, "aspect-[4/5]", `(max-width: 767px) 92vw, ${PORTRAIT_PAIR}`)}
              {frame(1, "aspect-[4/5] max-md:hidden", PORTRAIT_PAIR, "lazy")}
            </div>
          ) : portrait(cover) ? (
            frame(0, "mx-auto aspect-[4/5] w-full max-w-[calc(82svh*0.8)]", `(max-width: 767px) 92vw, ${PORTRAIT_PAIR}`)
          ) : (
            frame(0, "aspect-[16/9] max-h-[82svh] w-full max-lg:aspect-[3/2] max-md:aspect-[4/5]", "(max-width: 1279px) 100vw, 92vw")
          )}
        </div>
      </ProductCoverMotion>

      <ProductStoryMotion id="About" className="bg-cream pt-20 pb-28 text-ink max-md:pt-12 max-md:pb-20">
        <div className="mx-auto w-full max-w-[40rem] px-5">
          <p className="ps-lede font-heading text-[1.75rem] leading-[1.38] font-light max-md:text-[1.4375rem] max-md:leading-[1.4]">{lede}</p>
          <dl className="mt-14 border-t border-taupe/30 max-md:mt-10">
            {facts.map((f) => (
              <div key={f.label} className="ps-row flex items-baseline justify-between gap-8 border-b border-taupe/30 py-3.5">
                <dt className="small shrink-0 uppercase text-taupe-dark">{f.label}</dt>
                <dd className="paragraph text-right text-ink/85">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </ProductStoryMotion>

      {rest.length > 0 && (
        // a diptych cover with nothing after it leaves the gallery to phones, where the cover is one photo
        <ProjectGalleryMotion id="Photos" className={`bg-cream pb-32 text-ink max-md:pb-20 ${rows.length ? "" : "md:hidden"}`}>
          <div className="wrapper">
            <p className="pd-label small flex items-baseline justify-between gap-6 border-b border-taupe/30 pb-4 uppercase text-taupe-dark lg:mx-auto lg:max-w-[76rem]">
              {labels.photos}
              <span className="tabular-nums">{pad(total)}</span>
            </p>
            <ul aria-label={labels.list} className="mt-10 flex flex-col gap-5 max-md:mt-6 max-md:gap-3 lg:mx-auto lg:max-w-[76rem]">
              {[...rest.filter((r) => r.phoneOnly).map((r) => [r]), ...rows].map((row) => {
                const sum = row.reduce((s, r) => s + r.photo.ratio, 0);
                const stack = row.some((r) => !portrait(r.photo));
                return (
                  <li
                    key={row[0].index}
                    style={{ "--row": sum } as CSSProperties}
                    className={`pd-row mx-auto flex w-full max-w-[calc(82svh*var(--row))] gap-5 max-md:max-w-none max-md:gap-3 ${stack ? "max-md:flex-col" : ""} ${row[0].phoneOnly ? "md:hidden" : ""}`}
                  >
                    {row.map((r) => (
                      <div
                        key={r.index}
                        // grow in proportion to the ratio, scaled up: grow factors summing under 1 would leave the row part empty
                        style={{ "--r": r.photo.ratio, "--grow": r.photo.ratio * 100 } as CSSProperties}
                        className={`relative aspect-[var(--r)] min-w-0 flex-[var(--grow)_1_0%] overflow-hidden rounded-[1.25rem] bg-cream-dark max-md:rounded-xl ${stack ? "max-md:flex-none" : ""}`}
                      >
                        <PhotoButton index={r.index} className="h-full w-full">
                          <Img
                            sizes={rowSizes(r.photo.ratio / sum, sum, stack)}
                            src={r.photo.src}
                            alt={r.photo.alt}
                            className="pd-shot h-full w-full object-cover"
                          />
                        </PhotoButton>
                      </div>
                    ))}
                  </li>
                );
              })}
            </ul>
          </div>
        </ProjectGalleryMotion>
      )}

      <ProjectBrandMotion id="Brand" className="bg-cream pb-32 text-ink max-md:pb-20">
        <div className="wrapper">
          <div className="border-t border-taupe/30 pt-24 max-md:pt-14 lg:mx-auto lg:max-w-[76rem]">
            <p className="ab-kicker kicker text-center text-terracotta">{brand.kicker}</p>
            <ul className={`mt-12 grid gap-x-16 gap-y-16 max-md:mt-9 ${brand.items.length > 1 ? "lg:grid-cols-2" : "mx-auto max-w-[44rem] text-center"}`}>
              {brand.items.map((b) => (
                <li key={b.name} className="pd-brand">
                  <h2 className="pd-brand-name heading-2 font-light">
                    <BrandMark name={b.name} />
                  </h2>
                  <p className="small mt-4 uppercase text-taupe-dark">{b.category}</p>
                  <p className="pd-fade mt-6 font-heading text-[clamp(1.25rem,1.6vw,1.5rem)] leading-[1.45] font-light text-ink/80">{b.line}</p>
                  <Link href={b.link.href} className="pd-fade link mt-8 inline-block text-terracotta">
                    {b.link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {brand.used && (
              <div className="pd-fade mx-auto mt-16 max-w-[44rem] text-center max-md:mt-12">
                <p className="small uppercase text-taupe-dark">{brand.used.label}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
                  {brand.used.items.map((p) => (
                    <li key={p.href}>
                      <Link
                        href={p.href}
                        className="group/piece flex items-center gap-3 rounded-full border border-taupe/40 py-1 pr-5 pl-1 transition-colors duration-500 hover:border-ink/50"
                      >
                        <span className="size-10 shrink-0 overflow-hidden rounded-full bg-cream-dark">
                          <Img sizes="40px" src={p.src} alt="" style={p.position ? { objectPosition: p.position } : undefined} className="h-full w-full object-cover" />
                        </span>
                        <span className="small text-ink/80 transition-colors group-hover/piece:text-terracotta">{p.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </ProjectBrandMotion>
    </ProjectPhotos>
  );
}
