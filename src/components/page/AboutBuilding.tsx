import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { Kicker, Mixed } from "./About.parts";
import { COLLAGE } from "./AboutBuilding.collage";
import { AboutBuildingMotion } from "./AboutBuilding.motion";

type Props = {
  t: Dictionary["pages"]["about"]["building"];
  /** Seven photos, index-matched to t.imageAlts and the collage pieces; the first is the one the collage zooms into. */
  images: { src: PhotoSrc; position?: string }[];
};

const pieceVars = (i: number) => {
  const p = COLLAGE.landscape[i];
  const q = COLLAGE.portrait[i];
  return {
    "--x": `${p.x}%`, "--y": `${p.y}%`, "--w": `${p.w}%`, "--h": `${p.h}%`, "--c": p.clip,
    "--px": `${q.x}%`, "--py": `${q.y}%`, "--pw": `${q.w}%`, "--ph": `${q.h}%`, "--pc": q.clip,
  } as CSSProperties;
};

/**
 * The building on white, after the reference's single-residence gallery: the
 * building's photos cut from one slanted block, the white gaps between them
 * drawing the logogram's diagonals. While the stage is held, the outer
 * pieces leave the screen, the facade grows to fill it and its frame opens
 * out, then the "Semarang Icon" caption comes up over the photo.
 * Reduced motion: no hold, the collage and the caption simply stack.
 */
export function AboutBuilding({ t, images }: Props) {
  return (
    <AboutBuildingMotion id="Building" className="relative bg-white text-ink">
      <div className="wrapper pt-40 pb-16 max-lg:pt-28 max-md:pt-20 max-md:pb-10">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="bd-title heading-1 mt-8">
          <Mixed text={t.title} />
        </h2>
      </div>

      <div className="bd-track motion-safe:h-[300vh] max-md:motion-safe:h-[260vh]">
        <div className="bd-stage relative flex items-center justify-center overflow-clip motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-reduce:flex-col motion-reduce:gap-16 motion-reduce:pb-32">
          <div className="bd-box relative aspect-[3/2] w-[min(82rem,90vw,calc((100svh-6rem)*1.5))] portrait:aspect-[2/3] portrait:w-[min(90vw,calc((100svh-6rem)*2/3))]">
            {images.map((img, i) => (
              <div
                key={i}
                className={`bd-piece absolute top-(--y) left-(--x) h-(--h) w-(--w) overflow-hidden bg-neutral-100 [clip-path:var(--c)] portrait:top-(--py) portrait:left-(--px) portrait:h-(--ph) portrait:w-(--pw) portrait:[clip-path:var(--pc)] ${i === 0 ? "bd-main z-1" : ""}`}
                style={pieceVars(i)}
              >
                <Img
                  sizes={i === 0 ? "100vw" : "(orientation: portrait) 60vw, 30vw"}
                  src={img.src}
                  alt={t.imageAlts[i]}
                  className="bd-img h-full w-full object-cover"
                  style={{ objectPosition: img.position }}
                />
              </div>
            ))}
          </div>

          <div className="bd-caption z-2 motion-safe:invisible motion-safe:absolute motion-safe:inset-0 motion-safe:text-white">
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-charcoal/85 via-charcoal/35 to-transparent motion-reduce:hidden" />
            <div className="wrapper relative flex h-full items-end justify-between gap-16 pb-20 max-lg:flex-col max-lg:items-start max-lg:justify-end max-lg:gap-8 max-md:pb-14">
              <p className="bd-cap heading-2 w-[56%] font-light max-lg:w-full">{t.statement}</p>
              <p className="bd-cap paragraph w-[30%] max-lg:w-full max-lg:max-w-[30rem] motion-safe:text-white/85 motion-reduce:text-ink/70">{t.text}</p>
            </div>
          </div>
        </div>
      </div>
    </AboutBuildingMotion>
  );
}
