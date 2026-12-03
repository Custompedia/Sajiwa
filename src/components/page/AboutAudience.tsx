import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { Kicker, Mixed } from "./About.parts";
import { AboutAudienceMotion } from "./AboutAudience.motion";

type Props = {
  t: Dictionary["pages"]["about"]["audience"];
  /** One people-free space per audience, index-matched to t.items. */
  images: { src: string; position?: string }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/*
 * The mosaic from 1280px: three columns (wide, narrow, narrow) on a grid of
 * short rows, each card spanning its own number of rows, so heights and
 * ratios vary and the right column sits a row lower. `col` drives the drift:
 * cards in one column move together, so they never collide. Below 1280px the
 * columns get too narrow for the text over the photos, so the cards fall back
 * to a plain 2-column flow (first card wide), and one column on phones.
 */
const MOSAIC = [
  { place: "xl:col-start-1 xl:row-start-1 xl:row-span-6", col: 0, lead: true },
  { place: "xl:col-start-2 xl:row-start-1 xl:row-span-5", col: 1 },
  { place: "xl:col-start-3 xl:row-start-2 xl:row-span-5", col: 2 },
  { place: "xl:col-start-1 xl:row-start-7 xl:row-span-4", col: 0 },
  { place: "xl:col-start-2 xl:row-start-6 xl:row-span-5", col: 1 },
  { place: "xl:col-start-3 xl:row-start-7 xl:row-span-5", col: 2 },
];

/**
 * Who we work with, on taupe (ink text in the header): the brand guide's
 * audiences (p.7, occupations only) as an editorial mosaic of photo cards,
 * all readable at once: number, name and line sit at the bottom of each photo
 * in cream, over a gradient to black. The columns drift at slightly different
 * speeds as the page scrolls.
 */
export function AboutAudience({ t, images }: Props) {
  return (
    <AboutAudienceMotion id="Audience" className="relative bg-taupe pt-32 pb-36 text-ink max-lg:pt-24 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <div className="flex items-end justify-between gap-10 max-lg:flex-col max-lg:items-start max-lg:gap-6">
          <div>
            <Kicker>{t.kicker}</Kicker>
            <h2 className="au-title heading-1 mt-6">
              <Mixed text={t.title} />
            </h2>
          </div>
          <p className="au-intro paragraph max-w-[28rem] text-ink/80">{t.intro}</p>
        </div>

        <ol className="au-grid mt-14 grid grid-cols-2 gap-5 max-md:mt-10 max-md:grid-cols-1 max-md:gap-4 xl:auto-rows-[clamp(4rem,5.8vw,6.5rem)] xl:grid-cols-[4fr_3fr_3fr]">
          {t.items.map((a, i) => {
            const m = MOSAIC[i];
            return (
              <li
                key={a.name}
                data-col={m.col}
                className={`au-card group relative overflow-hidden rounded-[1.25rem] bg-charcoal text-cream max-md:aspect-square xl:aspect-auto ${m.place} ${m.lead ? "md:max-xl:col-span-2 md:max-xl:aspect-[16/9]" : "md:max-xl:aspect-[4/5]"}`}
              >
                {/* the settle runs on this wrapper, the hover ease-in on the photo, so the two never fight */}
                <div className="au-media absolute inset-0">
                  <Img
                    sizes={m.lead ? "(max-width: 1280px) 92vw, 40vw" : "(max-width: 768px) 92vw, (max-width: 1280px) 46vw, 30vw"}
                    src={images[i].src}
                    alt={a.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-1000 ease-sajiwa group-hover:scale-105"
                    style={{ objectPosition: images[i].position }}
                  />
                </div>
                {/* the gradient belongs to the text block: it fades out in the top padding and is at least 85% black
                    behind every line, however many lines the text wraps to */}
                <div className="au-copy absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,var(--color-charcoal)_0%,rgb(0_0_0/0.85)_calc(100%-5rem),transparent_100%)] p-7 pt-20 max-md:bg-[linear-gradient(to_top,var(--color-charcoal)_0%,rgb(0_0_0/0.85)_calc(100%-4.5rem),transparent_100%)] max-md:p-5 max-md:pt-18">
                  <span className="small tabular-nums text-cream/80">{pad(i + 1)}</span>
                  <h3 className={`heading-3 mt-2 ${m.lead ? "xl:text-[clamp(2.25rem,3vw,3.25rem)]" : ""}`}>{a.name}</h3>
                  <p className={`paragraph mt-3 max-w-[24rem] text-cream/80 transition-colors duration-500 group-hover:text-cream max-md:mt-2 ${m.lead ? "" : "xl:text-[0.9375rem]"}`}>{a.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </AboutAudienceMotion>
  );
}
