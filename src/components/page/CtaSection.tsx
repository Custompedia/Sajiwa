import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import { CtaMotion } from "./CtaSection.motion";

type Action = { href: string; label: string; external?: boolean };

type Props = {
  id: string;
  tone?: "light" | "dark";
  image: string;
  imageAlt?: string;
  kicker: string;
  heading: string;
  description: string;
  details?: { label: string; value: string }[];
  primary: Action;
  secondary?: Action;
  /** Photo on the right instead of the left. */
  flip?: boolean;
};

/**
 * Closing block for the inner pages (catalogue request, visit info, next step):
 * the photo rises from the bottom while the content drops in, words blur in,
 * and the photo zooms out gently, same rhythm as Services / Events.
 */
export function CtaSection({ id, tone = "light", image, imageAlt = "", kicker, heading, description, details, primary, secondary, flip }: Props) {
  const dark = tone === "dark";

  return (
    <CtaMotion id={id} className={`relative py-40 max-md:py-24 ${dark ? "bg-charcoal text-cream" : "bg-cream text-charcoal"}`}>
      <div className={`cta-trigger wrapper flex items-stretch gap-20 max-lg:flex-col max-lg:gap-12 ${flip ? "flex-row-reverse" : ""}`}>
        <div className="cta-image relative aspect-[4/5] w-5/12 overflow-hidden rounded-[1.25rem] max-lg:aspect-[4/3] max-lg:w-full">
          <Img sizes="(max-width: 1024px) 100vw, 42vw" src={image} alt={imageAlt} loading="lazy" className="cta-zoom h-full w-full object-cover" />
        </div>

        <div className="cta-content flex w-7/12 flex-col justify-between max-lg:w-full">
          <div>
            <p className={`kicker mb-5 ${dark ? "text-terracotta-light" : "text-terracotta"}`}>{kicker}</p>
            <h2 className={`cta-heading heading-2 ${dark ? "text-cream" : "text-ink"}`}>{heading}</h2>
            <p className={`paragraph mt-6 max-w-lg ${dark ? "text-cream/70" : "text-ink/65"}`}>{description}</p>
          </div>

          <div className="mt-14">
            {details && details.length > 0 && (
              <ul className={`cta-details divide-y border-y ${dark ? "divide-cream/15 border-cream/15" : "divide-taupe/30 border-taupe/30"}`}>
                {details.map((d) => (
                  <li key={d.label} className="cta-row flex items-baseline justify-between gap-6 py-4">
                    <span className={`small uppercase ${dark ? "text-cream/55" : "text-taupe-dark"}`}>{d.label}</span>
                    <span className="detail text-right">{d.value}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <PillButton href={primary.href} tone={dark ? "light" : "dark"} external={primary.external}>
                {primary.label}
              </PillButton>
              {secondary && (
                <PillButton href={secondary.href} tone={dark ? "light" : "dark"} external={secondary.external} className="opacity-70 hover:opacity-100">
                  {secondary.label}
                </PillButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </CtaMotion>
  );
}
