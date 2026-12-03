import Link from "next/link";
import { whatsappHref } from "@/lib/contact";
import { Img } from "@/components/ui/Img";
import { EventsMotion } from "./Events.motion";

type Props = {
  t: {
    kicker: string;
    heading: string;
    description: string;
    cta: string;
    register: string;
    labels: { date: string; time: string; venue: string };
    featured: { title: string; date: string; time: string; venue: string };
  };
  /** Where the text link goes. */
  ctaHref: string;
};

/**
 * Port of the reference "Installment": an image rising from the bottom while
 * its content rises from the top, a gentle zoom-out, and a parallax layer.
 * Here it features the next event from the Events CMS (poster in 4:5).
 */
export function Events({ t, ctaHref }: Props) {
  const f = t.featured;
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
        <div className="ev-image relative aspect-[4/5] w-5/12 overflow-hidden rounded-[1.25rem] max-lg:w-full max-lg:max-w-[34rem]">
          <Img sizes="(max-width: 1024px) 34rem, 42vw" src="/home/events/grand-opening.webp" alt={f.title} loading="lazy" className="ev-zoom h-full w-full object-cover" />
        </div>

        <div className="ev-content flex w-7/12 flex-col justify-between max-lg:w-full">
          <div>
            <p className="kicker mb-5 text-terracotta">{t.kicker}</p>
            <h2 className="hero text-[length:min(10rem,6.5vw)] text-ink max-lg:text-[length:clamp(2.5rem,9vw,4.5rem)]">
              {t.heading}
            </h2>
            <p className="paragraph mt-8 w-2/3 text-ink/70 max-lg:mt-6 max-md:w-full">{t.description}</p>
          </div>

          <div className="mt-16 max-lg:mt-10">
            <ul className="divide-y divide-taupe/40 border-y border-taupe/40">
              <li className="flex items-baseline justify-between gap-6 py-5">
                <span className="heading-3 text-ink italic">{f.title}</span>
              </li>
              <li className="flex justify-between gap-6 py-4">
                <span className="small text-taupe-dark uppercase">{t.labels.date}</span>
                <span className="detail text-ink">{f.date}</span>
              </li>
              <li className="flex justify-between gap-6 py-4">
                <span className="small text-taupe-dark uppercase">{t.labels.time}</span>
                <span className="detail text-ink">{f.time}</span>
              </li>
              <li className="flex justify-between gap-6 py-4">
                <span className="small text-taupe-dark uppercase">{t.labels.venue}</span>
                <span className="detail text-right text-ink">{f.venue}</span>
              </li>
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <a
                href={whatsappHref(`${f.title} - ${f.date}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="kicker rounded-full bg-terracotta px-8 py-4 text-cream transition-colors hover:bg-charcoal focus-visible:outline-terracotta"
              >
                {t.register}
              </a>
              <Link href={ctaHref} className="link text-ink">
                {t.cta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </EventsMotion>
  );
}
