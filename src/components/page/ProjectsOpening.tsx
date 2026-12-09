import type { Dictionary } from "@/i18n/dictionaries";
import { Kicker, Mixed } from "./About.parts";
import { ProjectsOpeningMotion } from "./ProjectsOpening.motion";

type Props = {
  t: Dictionary["pages"]["projects"]["opening"];
  /** The brands in chapter order; each links to its chapter (#brand-<id>). */
  brands: { id: string; name: string; category: string; count: string }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The page's title screen, on black so that the brand chapters after it,
 * alternating, end on white before the black footer: the heading centred
 * with its italic word and one line on how the page is ordered, then the
 * index of brands, each a
 * hairline, a number, the name, its material and how many projects it has,
 * jumping to its chapter. Hovering draws a white rule over the hairline.
 * On phones the index is a list of rows.
 */
export function ProjectsOpening({ t, brands }: Props) {
  return (
    <ProjectsOpeningMotion id="opening" className="relative bg-charcoal bg-[url(/home/intro/marquina.webp)] bg-cover bg-center pt-40 pb-32 text-white max-lg:pt-28 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper flex flex-col items-center text-center">
        <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
        <h2 className="po-title heading-1 mt-8 max-w-[16ch] text-[length:min(8rem,8.4vw)] leading-[0.98] max-lg:text-[length:min(5.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
          <Mixed text={t.title} />
        </h2>
        <p className="po-text paragraph mt-10 max-w-[38rem] text-white/70 max-md:mt-8">{t.text}</p>
      </div>

      <nav aria-labelledby="projects-index" className="wrapper mt-24 max-lg:mt-20 max-md:mt-14">
        <p id="projects-index" className="po-label small text-center uppercase text-neutral-400 max-md:text-left">
          {t.index}
        </p>
        <ol className="mt-10 grid grid-cols-5 gap-x-8 max-lg:grid-cols-3 max-lg:gap-y-12 max-md:mt-6 max-md:grid-cols-1 max-md:gap-y-0">
          {brands.map((b, i) => (
            <li key={b.id} className="po-brand">
              <a
                href={`#brand-${b.id}`}
                className="group relative flex flex-col pt-7 focus-visible:outline-offset-4 max-md:flex-row max-md:items-baseline max-md:gap-4 max-md:py-5"
              >
                <span aria-hidden className="po-rule absolute inset-x-0 top-0 h-px origin-left bg-white/15" />
                <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-white transition-transform duration-700 ease-(--ease-sajiwa) group-hover:scale-x-100" />
                <span className="small text-neutral-400 tabular-nums">{pad(i + 1)}</span>
                <span className="mt-4 font-heading text-[clamp(1.875rem,2.5vw,2.625rem)] leading-[1.05] font-light max-md:mt-0 max-md:flex-1 max-md:text-[1.75rem]">
                  {b.name}
                </span>
                <span className="small mt-4 uppercase text-neutral-400 max-md:hidden">{b.category}</span>
                <span className="small mt-1.5 text-white/65 max-md:mt-0">{b.count}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </ProjectsOpeningMotion>
  );
}
