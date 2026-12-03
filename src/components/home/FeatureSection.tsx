import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { FeatureMotion } from "./FeatureSection.motion";

type Props = {
  id: string;
  background: string;
  card: string;
  kicker: string;
  heading: string;
  description: string;
  /** `arrow: "down"` for a link further down the same page (e.g. a catalogue filter, `#stone`). */
  cta: { href: string; label: string; arrow?: "down" };
  /** Heading on the right (default) or left. */
  flip?: boolean;
  /**
   * Extra classes for the background photo, for subjects that sit off-centre: phones show a narrow,
   * full-height slice, so an object-position only moves it sideways and a `max-md:top-*` moves it down.
   */
  backgroundClassName?: string;
};

/**
 * The reference's most reused section (Location / Residences / Business /
 * Amenities): a full-bleed image wiped in from the left, background and inset
 * card on scroll parallax, a huge uppercase heading and a short paragraph.
 */
export function FeatureSection({ id, background, card, kicker, heading, description, cta, flip, backgroundClassName = "" }: Props) {
  return (
    <FeatureMotion id={id} className="relative z-1">
      <div className="trigger relative flex min-h-screen w-full items-stretch overflow-clip">
        <Img sizes="100vw"
          src={background}
          alt=""
          className={`background absolute top-1/3 h-[calc(100%+20rem)] w-full -translate-y-1/2 object-cover ${backgroundClassName}`}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-charcoal/40" />

        <div
          className={`wrapper relative z-1 flex items-stretch gap-10 max-lg:flex-col ${flip ? "flex-row-reverse" : ""}`}
        >
          <div className="flex w-1/3 flex-col items-start justify-between py-30 max-lg:w-2/3 max-lg:pt-28 max-lg:pb-12 max-md:w-full max-md:pt-24 max-md:pb-10">
            <div className="card-wrap relative aspect-[1.43/1] w-full overflow-hidden rounded-[1.25rem]">
              <Img sizes="(max-width: 768px) 90vw, 32vw"
                src={card}
                alt=""
                loading="lazy"
                className="portrait absolute -top-35 left-1/2 h-auto w-[130%] max-w-none -translate-x-1/2 object-cover"
              />
            </div>
            <div className="mt-10 max-lg:mt-8 max-md:mt-7">
              <p className="kicker mb-4 text-cream/75">{kicker}</p>
              <p className="paragraph w-4/5 text-cream/90 max-xl:w-full max-lg:max-w-[32rem]">{description}</p>
              <PillButton href={cta.href} tone="light" className="mt-8" arrow={cta.arrow}>
                {cta.label}
              </PillButton>
            </div>
          </div>

          <div
            className={`flex w-2/3 flex-col justify-end py-30 max-lg:w-full max-lg:flex-1 max-lg:items-start max-lg:pt-0 max-lg:pb-16 max-md:pb-12 ${flip ? "items-start" : "items-end"}`}
          >
            <h2
              className={`hero text-[length:min(10rem,8.5vw)] text-cream uppercase max-lg:text-left max-lg:text-[12vw] max-md:text-[13vw] ${flip ? "text-left" : "text-right"}`}
            >
              {heading}
            </h2>
          </div>
        </div>
      </div>
    </FeatureMotion>
  );
}
