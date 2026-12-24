import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { Kicker, Mixed } from "./About.parts";
import { AboutMotion } from "./About.motion";

type Photo = { src: PhotoSrc; position?: string };

type Props = {
  t: Dictionary["pages"]["about"]["background"];
  /** [portrait, upper right; square, lower left], index-matched to t.imageAlts. */
  images: [Photo, Photo];
};

/**
 * "Every material has a role" on black: a large statement that
 * inks in as it is read, the story in a narrow column under it, and two
 * photos side by side at different heights that drift apart as the chapter
 * scrolls past (they never overlap).
 */
export function AboutStory({ t, images }: Props) {
  return (
    <AboutMotion id="Story" className="relative overflow-x-clip bg-charcoal bg-[url(/home/intro/smoke.webp)] bg-cover bg-center py-28 text-white max-lg:py-24 max-md:py-20">
      <div className="wrapper">
        <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
        <h2 className="ab-title heading-1 mt-6">
          <Mixed text={t.title} />
        </h2>

        <div className="mt-16 flex items-start justify-between gap-16 max-lg:flex-col max-md:mt-10 max-md:gap-12">
          <div className="w-[54%] max-lg:w-full">
            <p className="ab-ink heading-3 font-light lg:text-[2.75rem] lg:leading-[1.12]">{t.statement}</p>
            <div className="mt-14 ml-[25%] w-[58%] space-y-5 max-lg:ml-0 max-lg:w-2/3 max-md:mt-10 max-md:w-full">
              {t.body.map((p, i) => (
                <p key={i} className="ab-lines paragraph text-white/70">
                  {p}
                </p>
              ))}
            </div>
          </div>

          <div className="relative w-[38%] max-lg:w-full max-lg:max-w-[36rem] max-lg:self-end">
            <div data-depth="-2" className="ml-auto aspect-[3/4] w-[58%] overflow-hidden rounded-[1.25rem] bg-white/5">
              <Img sizes="(max-width: 1024px) min(56vw, 21rem), 20vw" src={images[0].src} alt={t.imageAlts[0]} className="ab-img h-full w-full object-cover" style={{ objectPosition: images[0].position }} />
            </div>
            <div data-depth="2" className="-mt-[38%] aspect-square w-[38%] overflow-hidden rounded-[1.25rem] bg-white/5">
              <Img sizes="(max-width: 1024px) min(36vw, 14rem), 13vw" src={images[1].src} alt={t.imageAlts[1]} className="ab-img h-full w-full object-cover" style={{ objectPosition: images[1].position }} />
            </div>
          </div>
        </div>
      </div>
    </AboutMotion>
  );
}
