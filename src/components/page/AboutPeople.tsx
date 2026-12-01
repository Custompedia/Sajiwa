import { Img } from "@/components/ui/Img";
import { AboutPeopleMotion } from "./AboutPeople.motion";
import { FRAME_WIDE } from "./About.frames";

type Props = {
  t: { kicker: string; statement: string; text: string; visit: string; imageAlt: string };
  image: string;
};

/**
 * "One heart", the closing statement of the page after the reference's
 * about-the-investor ending: one slanted photo on the left, the serif statement
 * from the middle of the page with a paragraph and a note on visits under it.
 * It mirrors the opening section (text left, photos right).
 */
export function AboutPeople({ t, image }: Props) {
  return (
    <AboutPeopleMotion id="People" className="relative overflow-x-clip bg-cream py-40 text-charcoal max-lg:py-24">
      <div className="wrapper grid grid-cols-[42%_50%] justify-between gap-y-12 max-lg:grid-cols-1">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
          <p className="ap-fade kicker mb-8 text-terracotta max-md:mb-6">{t.kicker}</p>
          <h2 className="ap-statement font-heading text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.14] max-lg:max-w-[36rem]">{t.statement}</h2>
        </div>

        <div className="ap-frame aspect-[600/460] w-full self-center lg:col-start-1 lg:row-span-2 lg:row-start-1" style={{ clipPath: FRAME_WIDE.a }}>
          <Img sizes="(max-width: 1024px) 100vw, 42vw" src={image} alt={t.imageAlt} className="ap-img h-full w-full object-cover" />
        </div>

        <div className="max-w-[30rem] lg:col-start-2 lg:row-start-2">
          <p className="ap-fade paragraph text-ink/70">{t.text}</p>
          {/* leads into the footer's "Book a visit", the page's one call to action */}
          <p className="ap-fade small mt-8 leading-relaxed tracking-normal text-ink/55">{t.visit}</p>
        </div>
      </div>
    </AboutPeopleMotion>
  );
}
