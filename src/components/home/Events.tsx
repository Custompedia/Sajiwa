import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { eventCopy, eventDates, featuredEvent } from "@/lib/events";
import { renderTime } from "@/lib/now";
import { Img } from "@/components/ui/Img";
import { PillButton } from "@/components/ui/PillButton";
import { EventsMotion } from "./Events.motion";

type Props = { lang: Locale; t: Dictionary["events"] };

/**
 * Port of the reference "Installment": an image rising from the bottom while
 * its content rises from the top, a gentle zoom-out, and a parallax layer.
 * It features the next upcoming real event, or else the most recent past one
 * (as of the build), with its 4:5 poster; both the poster and the title open
 * the event page.
 */
export async function Events({ lang, t }: Props) {
  const event = featuredEvent(await renderTime());
  if (!event) return null;
  const copy = eventCopy(event, lang, t.items);
  const d = eventDates(event, lang);
  const href = `/${lang}/events/${event.slug}`;

  return (
    <EventsMotion id="Events" className="relative overflow-hidden bg-cream py-40 max-md:py-24">
      <Img
        sizes="100vw"
        src="/home/showroom/gallery.webp"
        alt=""
        loading="lazy"
        className="ev-parallax pointer-events-none absolute inset-x-0 top-0 h-[60%] w-full object-cover opacity-[0.07]"
      />
      <div className="ev-trigger wrapper relative flex items-stretch gap-16 max-lg:flex-col">
        <Link href={href} tabIndex={-1} aria-hidden className="ev-image group relative block aspect-[4/5] w-5/12 overflow-hidden rounded-[1.25rem] max-lg:w-full max-lg:max-w-[34rem]">
          <Img
            sizes="(max-width: 1024px) 34rem, 42vw"
            src={event.poster}
            alt=""
            loading="lazy"
            style={event.posterPosition ? { objectPosition: event.posterPosition } : undefined}
            className="ev-zoom h-full w-full object-cover transition-[filter] duration-700 group-hover:brightness-105"
          />
        </Link>

        <div className="ev-content flex w-7/12 flex-col justify-between max-lg:w-full">
          <div>
            <p className="kicker mb-5 text-terracotta">{t.kicker}</p>
            <h2 className="hero text-[length:min(10rem,6.5vw)] text-ink max-lg:text-[length:clamp(2.5rem,9vw,4.5rem)]">{t.heading}</h2>
            <p className="paragraph mt-8 w-2/3 text-ink/70 max-md:w-full">{t.description}</p>
          </div>

          <div className="mt-16 max-lg:mt-10">
            <ul className="divide-y divide-taupe/40 border-y border-taupe/40">
              <li className="py-5">
                <Link href={href} className="heading-3 text-ink italic transition-colors duration-500 hover:text-terracotta">
                  {copy.title}
                </Link>
              </li>
              <li className="flex justify-between gap-6 py-4">
                <span className="small text-taupe-dark uppercase">{t.labels.date}</span>
                <span className="detail text-right text-ink">{d.long}</span>
              </li>
              {d.time && (
                <li className="flex justify-between gap-6 py-4">
                  <span className="small text-taupe-dark uppercase">{t.labels.time}</span>
                  <span className="detail text-right text-ink">{d.time}</span>
                </li>
              )}
              <li className="flex justify-between gap-6 py-4">
                <span className="small text-taupe-dark uppercase">{t.labels.venue}</span>
                <span className="detail text-right text-ink">{`${event.venue.name}, ${event.venue.city}`}</span>
              </li>
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <PillButton href={href}>{t.view}</PillButton>
              <Link href={`/${lang}/events`} className="link text-ink">
                {t.all}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </EventsMotion>
  );
}
