import type { Dictionary } from "@/i18n/dictionaries";
import manifest from "@/lib/image-manifest.json";
import { Img } from "@/components/ui/Img";
import { Kicker, Mixed } from "./About.parts";
import { AboutAudienceMotion } from "./AboutAudience.motion";

type Photo = { src: string; position?: string };

type Props = {
  t: Dictionary["pages"]["about"]["audience"];
  /** One photo per audience, index-matched to t.items. */
  images: Photo[];
};

const MANIFEST: Record<string, { w: number; h: number }> = manifest;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Both frames are 4:5, so a landscape photo covering one is drawn wider than
 * the frame: `sizes` has to ask for that width, not the frame's.
 */
function sizes(src: string) {
  const m = MANIFEST[src];
  const f = m ? Math.max(1, m.w / m.h / 0.8).toFixed(2) : "1";
  // thumbnails are 7rem below 1280px; the frame is 4 of 12 columns (100vw - 160px padding - 11 gaps of 40px), capped at 30rem
  return `(max-width: 1279.98px) calc(112px * ${f}), (max-width: 1679.98px) calc((33.3vw - 80px) * ${f}), calc(480px * ${f})`;
}

/**
 * Who we work with, on black: the brand guide's six audiences (p.7) as a
 * numbered serif index. From 1280px the audience at the middle of the screen
 * (or under the pointer, or focused) comes to full white with its line beside
 * it, the others dim, and its photo takes over the one frame beside the list.
 * Below 1280px each audience sits beside its own small photo, all at once.
 * Without the motion (no JS, reduced motion) every name and line is shown.
 */
export function AboutAudience({ t, images }: Props) {
  return (
    <AboutAudienceMotion id="Audience" className="relative bg-charcoal bg-[url(/home/intro/shade.webp)] bg-cover bg-center py-28 text-white max-lg:py-24 max-md:py-20">
      <div className="wrapper">
        <div className="grid grid-cols-12 items-end gap-x-10 max-xl:grid-cols-1">
          <div className="col-span-8 max-xl:col-span-1">
            <Kicker className="text-neutral-400">{t.kicker}</Kicker>
            <h2 className="aa-title heading-1 mt-6">
              <Mixed text={t.title} />
            </h2>
          </div>
          <p className="aa-intro paragraph col-span-4 col-start-9 text-white/70 max-xl:col-span-1 max-xl:col-start-1 max-xl:mt-6 max-xl:max-w-[32rem]">{t.intro}</p>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-x-10 max-xl:mt-12 max-xl:grid-cols-1 max-md:mt-10">
          <ol className="aa-list col-span-8 border-b border-white/15 max-xl:col-span-1 max-xl:grid max-xl:grid-cols-2 max-xl:gap-x-10 max-xl:border-b-0 max-md:grid-cols-1">
            {t.items.map((a, i) => (
              <li
                key={a.name}
                tabIndex={0}
                className="aa-row group/row relative grid py-5 outline-offset-4 focus-visible:outline-2 focus-visible:outline-white max-xl:grid-cols-[7rem_minmax(0,1fr)] max-xl:items-start max-xl:gap-x-5 xl:cursor-default"
              >
                <span aria-hidden className="aa-rule absolute top-0 left-0 h-px w-full origin-left bg-white/15" />
                <div className="aspect-[4/5] overflow-hidden rounded-[0.75rem] bg-white/5 xl:hidden">
                  <Img sizes={sizes(images[i].src)} src={images[i].src} alt={a.alt} className="h-full w-full object-cover" style={{ objectPosition: images[i].position }} />
                </div>
                <div className="xl:grid xl:grid-cols-[3rem_minmax(0,1fr)_clamp(16rem,24vw,22rem)] xl:items-baseline xl:gap-x-8">
                  <span className="block font-body text-sm text-neutral-400 tabular-nums">{pad(i + 1)}</span>
                  <h3 className="mt-2 font-heading text-[1.75rem] leading-[1.1] font-light transition duration-700 ease-read group-data-[state=off]/row:opacity-30 group-data-[state=on]/row:translate-x-3 max-md:text-[1.625rem] xl:mt-0 xl:text-[clamp(2.75rem,3.4vw,4rem)] xl:leading-[1.05]">
                    {a.name}
                  </h3>
                  <p className="mt-3 font-body text-[0.9375rem] leading-[1.6] text-white/70 transition duration-500 ease-read group-data-[state=off]/row:translate-y-2 group-data-[state=off]/row:opacity-0 group-data-[state=on]/row:delay-150 xl:mt-0">
                    {a.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="col-span-4 max-xl:hidden">
            <div className="sticky top-24 ml-auto max-w-[30rem]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-white/5">
                <div className="aa-frame absolute inset-0">
                  {images.map((img, i) => (
                    <Img
                      key={img.src}
                      sizes={sizes(img.src)}
                      src={img.src}
                      alt={t.items[i].alt}
                      data-on={i === 0 ? "" : undefined}
                      className="aa-photo absolute inset-0 h-full w-full scale-[1.06] object-cover opacity-0 transition-[opacity,scale] delay-700 duration-[700ms,1600ms] ease-read data-on:z-10 data-on:scale-100 data-on:opacity-100 data-on:delay-0"
                      style={{ objectPosition: img.position }}
                    />
                  ))}
                </div>
              </div>
              <p aria-hidden className="mt-4 font-body text-sm text-neutral-400 tabular-nums">
                <span className="aa-count text-white">01</span> / {pad(t.items.length)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AboutAudienceMotion>
  );
}
