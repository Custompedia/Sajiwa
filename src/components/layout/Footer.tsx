import Link from "next/link";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, PHONE_DISPLAY, whatsappHref } from "@/lib/contact";
import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { FooterMotion } from "./Footer.motion";

type Props = {
  lang: string;
  nav: Record<string, string>;
  t: {
    heading: string;
    visit: string;
    address: string;
    follow: string;
    contact: string;
    rights: string;
    imageAlt: string;
  };
  waMessage: string;
  bookLabel: string;
};

/**
 * Footer like the reference: links/contact on top, then the building itself
 * fills the bottom of the page (full-bleed, gentle parallax) with the name
 * set large in the corner, letter by letter.
 */
export function Footer({ lang, nav, t, waMessage, bookLabel }: Props) {
  const links = [
    ["about", `/${lang}/about`],
    ["materials", `/${lang}/materials`],
    ["projects", `/${lang}/projects`],
    ["events", `/${lang}/events`],
    ["careers", `/${lang}/careers`],
  ] as const;

  return (
    <FooterMotion as="footer" className="relative bg-charcoal text-white">
      <div className="wrapper pt-32 pb-16 max-md:pt-20">
        <div className="flex items-end justify-between gap-10 max-lg:flex-col max-lg:items-start">
          <h2 className="foot-heading heading-2 w-7/12 max-lg:w-full">{t.heading}</h2>
          <PillButton href={whatsappHref(waMessage)} external tone="light">
            {bookLabel}
          </PillButton>
        </div>

        <div className="mt-16 grid grid-cols-4 gap-10 border-t border-white/15 pt-10 max-lg:grid-cols-2 max-md:mt-12 max-md:gap-x-6 max-md:gap-y-9 max-md:pt-9">
          <div className="max-md:col-span-2">
            <p className="kicker mb-4 text-terracotta-light">{t.visit}</p>
            <p className="paragraph text-white/75">{t.address}</p>
          </div>
          <div>
            <p className="kicker mb-4 text-terracotta-light">{t.contact}</p>
            <a href={whatsappHref(waMessage)} target="_blank" rel="noopener noreferrer" className="paragraph block py-1 text-white/75 hover:text-white max-md:py-2.5">
              WhatsApp <span className="whitespace-nowrap">{PHONE_DISPLAY}</span>
            </a>
            <a href="https://sajiwa.co.id" className="paragraph block py-1 text-white/75 hover:text-white max-md:py-2.5">
              sajiwa.co.id
            </a>
          </div>
          <div>
            <p className="kicker mb-4 text-terracotta-light">{t.follow}</p>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="paragraph block py-1 text-white/75 hover:text-white max-md:py-2.5">
              Instagram <span className="whitespace-nowrap">{INSTAGRAM_HANDLE}</span>
            </a>
          </div>
          <nav className="flex flex-col gap-2 max-md:col-span-2 max-md:grid max-md:grid-cols-2 max-md:gap-x-6 max-md:gap-y-0 max-md:border-t max-md:border-white/15 max-md:pt-6">
            {links.map(([key, href]) => (
              <Link key={key} href={href} className="paragraph text-white/75 hover:text-white max-md:py-2.5 max-md:font-heading max-md:text-[1.375rem] max-md:leading-tight">
                {nav[key]}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* The building stays in view at the very end of the page */}
      <div className="foot-stage relative h-[92vh] overflow-hidden max-lg:h-[72svh] max-md:h-[62svh]">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-1 h-40 bg-linear-to-b from-charcoal to-transparent" />
        <Img
          sizes="100vw"
          src="/home/footer-dusk.webp"
          alt={t.imageAlt}
          loading="lazy"
          className="foot-photo absolute inset-0 h-full w-full object-cover object-[50%_55%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-charcoal/55 to-transparent" />
        {/* clear of the floating buttons: below 1024px they sit bottom right, so the name moves above the line; from 1024px the moodboard button sits in the corner */}
        <div data-listen-avoid className="wrapper absolute inset-x-0 bottom-0 flex items-end justify-between pb-8 max-lg:flex-col-reverse max-lg:items-start max-lg:gap-2 max-md:pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pr-20">
          <p className="small text-white/70 max-lg:pr-48 max-md:pr-40">© 2026 SAJIWA. {t.rights}</p>
          <h2 className="foot-name font-heading text-[length:min(9rem,9vw)] leading-none font-light text-white uppercase max-md:-ml-1 max-md:text-[19vw]">
            Sajiwa
          </h2>
        </div>
      </div>
    </FooterMotion>
  );
}
