import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { FRAME_TALL } from "@/components/home/Values.frames";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";

type Props = {
  t: Dictionary["pages"]["careers"]["benefits"];
  image: { src: PhotoSrc; position?: string };
  /** Show the note that the list is still an example. */
  example: boolean;
};

/**
 * What working here gives you, on white: one photo of the showroom in the
 * tall slanted SAJIWA frame (the home page's Values frame), drifting slightly
 * as the section passes, beside the title and six numbered benefits in two
 * columns of small text. The photo is the slot for a team photo later.
 */
export function CareersBenefits({ t, image, example }: Props) {
  return (
    <AboutMotion id="benefit" className="relative overflow-x-clip bg-white pt-32 pb-32 text-ink max-lg:pt-24 max-lg:pb-24 max-md:pt-20 max-md:pb-20">
      <div className="wrapper grid grid-cols-12 items-center gap-x-10 gap-y-14 max-lg:grid-cols-1">
        <div className="col-span-5 max-lg:col-span-1 max-lg:mx-auto max-lg:w-full max-lg:max-w-[28rem]">
          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100" data-depth="1.5" style={{ clipPath: FRAME_TALL.a }}>
            <Img
              sizes="(max-width: 1023px) 92vw, 40vw"
              src={image.src}
              alt={t.imageAlt}
              loading="lazy"
              className="ab-img h-full w-full object-cover"
              style={image.position ? { objectPosition: image.position } : undefined}
            />
          </div>
        </div>

        <div className="col-span-6 col-start-7 max-lg:col-span-1 max-lg:col-start-1">
          <Kicker className="text-terracotta">{t.kicker}</Kicker>
          <h2 className="ab-title heading-2 mt-6">
            <Mixed text={t.title} />
          </h2>
          <p className="ab-lines paragraph mt-8 max-w-[32rem] text-ink/70">{t.lead}</p>

          <ul className="mt-14 grid grid-cols-2 gap-x-10 gap-y-10 border-t border-ink/15 pt-10 max-md:mt-10 max-md:grid-cols-1 max-md:gap-y-8">
            {t.items.map((item, i) => (
              <li key={i} className="ab-rise">
                <p className="kicker text-[0.75rem] text-neutral-600">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="detail mt-3">{item.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-[1.6] text-ink/70">{item.text}</p>
              </li>
            ))}
          </ul>
          {example && <p className="small mt-10 text-neutral-600 italic">{t.note}</p>}
        </div>
      </div>
    </AboutMotion>
  );
}
