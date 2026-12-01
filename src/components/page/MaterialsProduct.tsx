import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { MaterialsListen } from "./MaterialsListen";

type Photo = { src: string; alt: string; position?: string };
type Action = { href: string; label: string };

type Props = {
  /** Main photo first, then square extras; at most three. */
  photos: Photo[];
  name: string;
  /** "Daalderop · Bath & Water"; left out when the brand is not known, as the breadcrumb already names the material. */
  meta?: string;
  text: string;
  /** "03 / 16" */
  number: string;
  breadcrumb: { label: string; items: Action[] };
  ask: Action;
  secondary: Action[];
  /** Rows that have data only; the block is left out when empty. */
  specs: { title: string; rows: { label: string; value: string }[] };
  audio?: { src: string; label: string; pauseLabel: string };
  /** "Photo {n} of {total}" */
  photoLabel: string;
};

/**
 * One piece, as it opens from its NFC tag or QR code: built for a phone held
 * in front of the material. Phones get the photo full-bleed (swipe for more),
 * then name, description and the WhatsApp actions within the first screen and
 * a half. From 1024px the photos fill the left half and the text stays beside
 * them in the right half, name at the top, actions level with the photo's
 * bottom edge. No scroll animation: the page has to be readable at once.
 */
export function MaterialsProduct({ photos, name, meta, text, number, breadcrumb, ask, secondary, specs, audio, photoLabel }: Props) {
  const many = photos.length > 1;
  return (
    <section className="bg-cream pt-32 pb-32 text-ink max-lg:pt-28 max-lg:pb-24 max-md:pt-0 max-md:pb-20">
      <div className="wrapper grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1 max-lg:gap-10 max-md:gap-8 max-md:px-0">
        <ul
          className={`flex flex-col gap-8 max-lg:flex-row max-lg:gap-3 max-md:gap-0 ${many ? "max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto max-lg:[scrollbar-width:none]" : ""}`}
        >
          {photos.map((p, i) => (
            <li key={p.src} className="relative w-full shrink-0 snap-start">
              <Img
                sizes="(max-width: 1023px) 100vw, 50vw"
                src={p.src}
                alt={p.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                style={p.position ? { objectPosition: p.position } : undefined}
                className={`w-full rounded-[1.25rem] bg-cream-dark object-cover max-md:rounded-none max-md:rounded-b-[1.25rem] ${
                  i === 0 ? "h-[calc(100svh-11rem)] max-h-[60rem] min-h-[32rem] max-lg:aspect-[4/5] max-lg:h-auto max-lg:max-h-[80svh] max-lg:min-h-0 max-md:aspect-square" : "aspect-square"
                }`}
              />
              {many && (
                <span className="small absolute right-4 bottom-4 rounded-full bg-charcoal/60 px-3 py-1.5 text-cream tabular-nums backdrop-blur-sm lg:hidden">
                  <span aria-hidden>
                    {i + 1} / {photos.length}
                  </span>
                  <span className="sr-only">{photoLabel.replace("{n}", String(i + 1)).replace("{total}", String(photos.length))}</span>
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="flex min-h-[min(calc(100svh-11rem),60rem)] flex-col justify-between gap-12 lg:sticky lg:top-32 max-lg:min-h-0 max-lg:gap-10 max-md:gap-6 max-md:px-5">
          <div>
            <div className="flex items-baseline justify-between gap-6">
              <nav aria-label={breadcrumb.label}>
                <ol className="kicker flex flex-wrap items-baseline gap-x-2 text-taupe-dark max-md:text-[0.75rem]">
                  {breadcrumb.items.map((b, i) => (
                    <li key={b.href} className="flex items-baseline gap-x-2">
                      {i > 0 && <span aria-hidden className="text-taupe">/</span>}
                      <Link href={b.href} className="transition-colors duration-500 hover:text-terracotta">
                        {b.label}
                      </Link>
                    </li>
                  ))}
                </ol>
              </nav>
              <span className="small shrink-0 text-taupe tabular-nums">{number}</span>
            </div>
            <h1 className="hero mt-8 text-[length:min(6rem,5.2vw)] leading-[0.95] uppercase max-lg:text-[length:min(4.5rem,9vw)] max-md:mt-5 max-md:text-[length:min(2.75rem,11.5vw)]">
              {name}
            </h1>
            {meta && <p className="small mt-6 uppercase text-taupe-dark max-md:mt-4">{meta}</p>}
            <div aria-hidden className="mt-6 border-b border-taupe/30 max-md:mt-4" />
          </div>

          <div className="max-w-[34rem] max-lg:max-w-none">
            <p className="paragraph text-ink/80">{text}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 max-md:mt-8">
              <PillButton href={ask.href} external className="max-md:w-full max-md:justify-between">
                {ask.label}
              </PillButton>
              <div className="flex flex-wrap gap-x-8 gap-y-5">
                {secondary.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link text-terracotta">
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            {audio && (
              <div className="mt-10 border-t border-taupe/30 pt-8">
                <MaterialsListen {...audio} />
              </div>
            )}
            {specs.rows.length > 0 && (
              <div className="mt-10 border-t border-taupe/30 pt-8">
                <h2 className="kicker text-terracotta">{specs.title}</h2>
                <dl className="mt-6">
                  {specs.rows.map((r) => (
                    <div key={r.label} className="flex gap-6 border-b border-taupe/20 py-3">
                      <dt className="small w-[9rem] shrink-0 pt-0.5 uppercase text-taupe-dark">{r.label}</dt>
                      <dd className="paragraph">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
