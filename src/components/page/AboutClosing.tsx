import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { Arrow, PillButton } from "@/components/ui/PillButton";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";

type Props = {
  t: Dictionary["pages"]["about"]["closing"];
  /** WhatsApp link that books a visit. */
  visit: string;
  /** The next chapter: its page, its title and a photo shown inside the title. */
  next: { href: string; title: string; image: PhotoSrc; position?: string };
};

/**
 * The invitation to visit on white (the launch post's last slide): a large
 * title on the left, one line and a button that books a visit on WhatsApp on
 * the right, level with its last line, then a "next
 * chapter" link whose title carries a small rounded photo between its first
 * word and the rest, ending in an arrow. On hover the photo opens out to the right while the
 * words after it slide over by the same distance (clip-path and transforms,
 * so nothing reflows).
 */
export function AboutClosing({ t, visit, next }: Props) {
  const [first, ...rest] = next.title.split(" ");
  return (
    <AboutMotion id="Visit" className="relative overflow-x-clip bg-white pt-28 pb-24 text-ink max-lg:pt-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <div className="mt-6 grid grid-cols-12 gap-x-10 gap-y-8 max-lg:grid-cols-1">
          <h2 className="ab-title col-span-7 font-heading text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1.08] font-light max-lg:col-span-1 max-lg:max-w-[22ch]">
            <Mixed text={t.title} />
          </h2>
          <div className="col-span-4 col-start-9 self-end max-lg:col-span-1 max-lg:col-start-1 max-lg:max-w-[30rem]">
            <p className="ab-lines paragraph text-ink/70">{t.text}</p>
            <PillButton href={visit} external className="ab-rise mt-8">
              {t.cta}
            </PillButton>
          </div>
        </div>

        <div className="ab-rise mt-20 border-t border-ink/15 pt-12 max-lg:mt-20 max-md:mt-14 max-md:pt-10">
          <p className="kicker text-neutral-600">{t.next}</p>
          {/* pr: room for the 0.6em the last words slide on hover */}
          <Link href={next.href} className="group mt-6 inline-block pr-[0.6em] heading-1 max-md:mt-4">
            <span className="inline-block">{first}</span>
            <span className="relative mx-[0.18em] inline-block h-[0.74em] w-[1.5em] align-[-0.04em]">
              <span className="absolute inset-y-0 left-0 w-[2.1em] overflow-hidden [clip-path:inset(0_0.6em_0_0_round_0.14em)] transition-[clip-path] duration-1000 ease-read group-hover:[clip-path:inset(0_0_0_0_round_0.14em)] group-focus-visible:[clip-path:inset(0_0_0_0_round_0.14em)]">
                <Img
                  sizes="12rem"
                  src={next.image}
                  alt={t.nextImageAlt}
                  className="ab-img h-full w-full object-cover transition-transform duration-1000 ease-read group-hover:scale-110"
                  style={{ objectPosition: next.position }}
                />
              </span>
            </span>
            <span className="inline-block transition-transform duration-1000 ease-read group-hover:translate-x-[0.6em] group-focus-visible:translate-x-[0.6em]">
              {rest.join(" ")}
              {/* the arrow rides with the last words, so it moves on hover with them */}
              <span aria-hidden className="ml-[0.3em] inline-block w-[0.62em] align-[0.12em] [&_svg]:w-full">
                <Arrow />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </AboutMotion>
  );
}
