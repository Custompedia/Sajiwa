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
            {/* pr: room for the 0.6em the last words slide on hover, so they never reach the button */}
            <Link href={next.href} className="cl-next group mt-6 block pr-[0.6em] heading-1 max-md:mt-4">
              <span className="cl-word inline-block">{first}</span>
              {/*
                The thumbnail's slot keeps its width, so nothing reflows on hover (a width
                transition re-laid the words out every frame and made them shimmer): the
                photo opens out to the right through its clip-path while the words after
                it slide over by the same 0.6em, transforms only.
              */}
              <span className="cl-thumb relative mx-[0.18em] inline-block h-[0.74em] w-[1.5em] align-[-0.04em]">
                <span className="absolute inset-y-0 left-0 w-[2.1em] overflow-hidden [clip-path:polygon(8.6%_0%,71.4%_13%,62.9%_100%,0%_87%)] transition-[clip-path] duration-1000 ease-read group-hover:[clip-path:polygon(12%_0%,100%_13%,88%_100%,0%_87%)] group-focus-visible:[clip-path:polygon(12%_0%,100%_13%,88%_100%,0%_87%)]">
                  <Img
                    sizes="12rem"
                    src={next.image}
                    alt={t.nextImageAlt}
                    className="h-full w-full object-cover transition-transform duration-1000 ease-read group-hover:scale-110"
                  />
                </span>
              </span>
              <span className="cl-word inline-block will-change-transform transition-transform duration-1000 ease-read group-hover:translate-x-[0.6em] group-focus-visible:translate-x-[0.6em]">{rest.join(" ")}</span>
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
