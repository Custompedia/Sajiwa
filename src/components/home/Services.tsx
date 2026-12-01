import { PillButton } from "@/components/ui/PillButton";
import { whatsappHref } from "@/lib/contact";
import { Img } from "@/components/ui/Img";
import { ServicesMotion } from "./Services.motion";

type Props = {
  t: { kicker: string; heading: string; description: string; items: string[]; cta: string };
  waMessage: string;
};

/**
 * Port of the reference "Installment": the photo rises from the bottom while the
 * content drops in from the top, a gentle zoom-out, a parallax layer behind.
 * Content = SAJIWA's seven services (from the official content brief).
 */
export function Services({ t, waMessage }: Props) {
  return (
    <ServicesMotion id="Services" className="relative overflow-hidden bg-charcoal text-cream">
      {/* Flush split like the reference "Installment": photo edge-to-edge on the left, panel on the right */}
      <div className="sv-trigger flex min-h-screen items-stretch max-lg:flex-col">
        <div className="sv-image relative w-[55%] overflow-hidden max-lg:aspect-[4/3] max-lg:w-full">
          <Img
            sizes="(max-width: 1024px) 100vw, 55vw"
            src="/home/services/consultation-gallery.webp"
            alt="A Sajiwa consultant with guests in the stone gallery"
            loading="lazy"
            className="sv-zoom sv-parallax absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover object-[30%_45%]"
          />
        </div>

        <div className="sv-content flex w-[45%] flex-col justify-center px-20 py-28 max-xl:px-12 max-lg:w-full max-md:px-5 max-md:py-20">
          <p className="kicker mb-5 text-taupe-light">{t.kicker}</p>
          <h2 className="sv-heading heading-2">{t.heading}</h2>
          <p className="paragraph mt-5 max-w-md text-cream/65">{t.description}</p>
          <ol className="sv-list mt-12 divide-y divide-cream/15 border-b border-cream/15">
            {t.items.map((item, i) => (
              <li key={item} className="sv-item flex items-center gap-7 py-[0.95rem]">
                <span className="w-14 font-heading text-[2.25rem] leading-none text-taupe-light italic">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="detail text-cream/90">{item}</span>
              </li>
            ))}
          </ol>
          <div className="mt-12">
            <PillButton href={whatsappHref(waMessage)} external tone="light">
              {t.cta}
            </PillButton>
          </div>
        </div>
      </div>
    </ServicesMotion>
  );
}
