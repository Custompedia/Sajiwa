import { PillButton } from "@/components/ui/PillButton";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { PageHeroMotion } from "./PageHero.motion";

type Props = {
  image: PhotoSrc;
  /** CSS object-position for the photo, e.g. "50% 70%". */
  position?: string;
  kicker?: string;
  title: string;
  description?: string;
  cta?: { href: string; label: string; external?: boolean; arrow?: "right" | "down" };
  /** Opacity of the flat charcoal shade over the photo (raise for bright photos). */
  shade?: number;
};

/**
 * Opening of every inner page, after the reference subpages: a full-viewport
 * photo that settles from scale 1.1 and a soft blur, the big serif title
 * bottom-left fading up letter by letter, then the paragraph and button.
 */
export function PageHero({ image, position, kicker, title, description, cta, shade = 0.4 }: Props) {
  return (
    <PageHeroMotion className="relative h-svh min-h-[40rem] overflow-hidden bg-charcoal text-white">
      <div className="ph-media absolute inset-0">
        <Img
          sizes="100vw"
          src={image}
          alt=""
          fetchPriority="high"
          className="ph-image h-full w-full object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      <div className="absolute inset-0 bg-charcoal" style={{ opacity: shade }} />

      <div className="ph-content invisible wrapper relative z-1 flex h-full flex-col justify-end pb-16 max-lg:pb-24 max-md:pb-22">
        {kicker && <p className="ph-kicker kicker mb-6 text-white/80">{kicker}</p>}
        <h1 className="ph-title hero max-w-[14ch] text-[length:clamp(3rem,10vw,11rem)] text-white uppercase max-md:text-[length:clamp(2.75rem,13vw,3.75rem)]">
          {title}
        </h1>
        {(description || cta) && (
          <div className="mt-10 flex items-end justify-between gap-10 border-t border-white/25 pt-8 max-md:mt-8 max-md:flex-col max-md:items-start max-md:gap-6">
            {description && <p className="ph-fade paragraph max-w-xl text-white/85">{description}</p>}
            {cta && (
              <div className="ph-fade shrink-0">
                <PillButton href={cta.href} tone="light" external={cta.external} arrow={cta.arrow}>
                  {cta.label}
                </PillButton>
              </div>
            )}
          </div>
        )}
      </div>
    </PageHeroMotion>
  );
}
