import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { Kicker } from "./About.parts";
import { AboutClosingMotion } from "./AboutClosing.motion";

type Props = {
  t: Dictionary["pages"]["about"]["closing"];
  /** The next chapter: its page, its title and a photo shown inside the title. */
  next: { href: string; title: string; image: string };
  visitHref: string;
};

/**
 * Chapter 6 on terracotta (all text full cream): the "one heart" line set as a
 * large italic quote, then a "next chapter" link whose huge title carries a
 * small slanted photo between its first word and the rest (after Marvell's
 * next-project footer), and the showroom pill.
 */
export function AboutClosing({ t, next, visitHref }: Props) {
  const [first, ...rest] = next.title.split(" ");
  return (
    <AboutClosingMotion id="OneHeart" className="relative overflow-x-clip bg-terracotta pt-40 pb-32 text-cream max-lg:pt-28 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <Kicker>{t.kicker}</Kicker>
        <blockquote className="relative mt-12 max-w-[25ch] lg:ml-[16.66%] font-heading text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1.08] font-light italic max-md:mt-8">
          {/* hanging quote mark, outside the line masks of the reveal */}
          <span aria-hidden className="cl-mark absolute top-0 right-full pr-[0.08em]">
            “
          </span>
          <p className="cl-quote">{t.quote}</p>
        </blockquote>

        <div className="mt-36 flex items-end justify-between gap-12 border-t border-cream/25 pt-12 max-lg:mt-24 max-lg:flex-col max-lg:items-start max-md:mt-16 max-md:pt-10">
          <div>
            <p className="cl-fade kicker">{t.next}</p>
            <Link href={next.href} className="cl-next group mt-6 block heading-1 max-md:mt-4">
              <span className="cl-word inline-block">{first}</span>
              <span
                className="cl-thumb mx-[0.18em] inline-block h-[0.74em] w-[1.5em] overflow-hidden align-[-0.04em] transition-[width] duration-700 ease-sajiwa group-hover:w-[2.1em] group-focus-visible:w-[2.1em]"
                style={{ clipPath: "polygon(12% 0%, 100% 13%, 88% 100%, 0% 87%)" }}
              >
                <Img
                  sizes="12rem"
                  src={next.image}
                  alt={t.nextImageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-sajiwa group-hover:scale-110"
                />
              </span>
              <span className="cl-word inline-block">{rest.join(" ")}</span>
            </Link>
          </div>
          <div className="cl-fade shrink-0">
            <PillButton href={visitHref} tone="light">
              {t.visit}
            </PillButton>
          </div>
        </div>
      </div>
    </AboutClosingMotion>
  );
}
