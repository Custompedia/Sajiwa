import Link from "next/link";
import type { ComponentProps } from "react";
import { Kicker, Mixed } from "./About.parts";
import { EventCollage } from "./EventCollage";
import { EventsDocsMotion } from "./EventsDocs.motion";

type Props = {
  kicker: string;
  title: string;
  /** The event the photos come from, linked under the collage. */
  source: { href: string; label: string };
} & ComponentProps<typeof EventCollage>;

/** Past gatherings on black: centred title, the collage, and the event the photos are from. */
export function EventsDocs({ kicker, title, source, ...collage }: Props) {
  return (
    <EventsDocsMotion id="documentation" className="relative overflow-x-clip bg-charcoal pt-36 pb-32 text-cream max-lg:pt-28 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <div className="flex flex-col items-center text-center">
          <Kicker className="text-terracotta-light">{kicker}</Kicker>
          <h2 className="ed-title heading-1 mt-6 text-[length:min(7rem,7.4vw)] leading-[0.98] max-lg:text-[length:min(5.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
            <Mixed text={title} />
          </h2>
        </div>
        <div className="mt-16 max-md:mt-12">
          <EventCollage {...collage} />
        </div>
        <p className="ed-source mt-14 text-center max-md:mt-10">
          <Link href={source.href} className="link text-cream/85 hover:text-cream">
            {source.label}
          </Link>
        </p>
      </div>
    </EventsDocsMotion>
  );
}
