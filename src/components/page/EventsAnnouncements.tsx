import type { ComponentProps } from "react";
import { Kicker, Mixed } from "./About.parts";
import { EventsBoard } from "./EventsBoard";
import { EventsAnnouncementsMotion } from "./EventsAnnouncements.motion";

type Props = { kicker: string; title: string } & ComponentProps<typeof EventsBoard>;

/** Title first and centred on cream, then the board of announcements. */
export function EventsAnnouncements({ kicker, title, ...board }: Props) {
  return (
    <EventsAnnouncementsMotion id="announcements" className="relative bg-cream pt-36 pb-36 text-ink max-lg:pt-28 max-lg:pb-28 max-md:pt-20 max-md:pb-20">
      <div className="wrapper">
        <div className="flex flex-col items-center text-center">
          <Kicker className="text-terracotta">{kicker}</Kicker>
          <h2 className="ea-title heading-1 mt-6 text-[length:min(7rem,7.4vw)] leading-[0.98] max-lg:text-[length:min(5.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
            <Mixed text={title} />
          </h2>
        </div>
        <div className="mt-14 max-md:mt-10">
          <EventsBoard {...board} />
        </div>
      </div>
    </EventsAnnouncementsMotion>
  );
}
