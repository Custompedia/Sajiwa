import { PillButton } from "@/components/ui/PillButton";
import { Kicker, Mixed } from "./About.parts";
import { EventsFollowMotion } from "./EventsFollow.motion";

type Props = {
  kicker: string;
  heading: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
};

/** A short, calm cream band between the black gallery and the black footer: where new dates are announced. */
export function EventsFollow({ kicker, heading, primary, secondary }: Props) {
  return (
    <EventsFollowMotion id="follow" className="bg-cream py-24 text-ink max-md:py-16">
      <div className="wrapper flex flex-col items-center text-center">
        <Kicker className="text-terracotta">{kicker}</Kicker>
        <h2 className="ef-title heading-3 mt-4 text-[clamp(1.75rem,2.6vw,2.5rem)]">
          <Mixed text={heading} />
        </h2>
        <div className="ef-actions mt-8 flex flex-wrap justify-center gap-3">
          <PillButton href={primary.href} external>
            {primary.label}
          </PillButton>
          <PillButton href={secondary.href} external className="opacity-75 hover:opacity-100">
            {secondary.label}
          </PillButton>
        </div>
      </div>
    </EventsFollowMotion>
  );
}
