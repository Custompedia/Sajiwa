import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import type { PhotoSrc } from "@/lib/cms/photo";
import { Kicker, Mixed } from "./About.parts";
import { AboutAudienceMotion } from "./AboutAudience.motion";
import { FRAME, GAP, PIECES } from "./AboutAudience.puzzle";

type Photo = { src: PhotoSrc; position?: string };

type Props = {
  t: Dictionary["pages"]["about"]["audience"];
  /** One photo per audience, index-matched to t.items. */
  images: Photo[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Who we work with, on black. On a wide landscape screen it is one scrolled
 * scene: the audiences' photos arrive as the pieces of a puzzle beside the
 * title, the view zooms into the first piece until it is a frame of 90% of
 * the screen, then the row of frames scrolls sideways on the same background,
 * each naming its audience and what SAJIWA brings them in its shaded corner. Elsewhere (phones, portrait tablets,
 * reduced motion) the audiences are a plain list, each with its photo.
 */
export function AboutAudience({ t, images }: Props) {
  const heading = (
    <>
      <Kicker className="text-terracotta-light">{t.kicker}</Kicker>
      <h2 className="aa-title mt-6 font-heading text-[length:clamp(3rem,5.2vw,6rem)] leading-[1] font-light">
        <Mixed text={t.title} />
      </h2>
      <p className="aa-intro paragraph mt-6 max-w-[26rem] text-white/70">{t.intro}</p>
    </>
  );

  return (
    <AboutAudienceMotion id="Audience" className="relative bg-charcoal text-white">
      {/* the list: phones, portrait tablets, reduced motion */}
      <div className="bg-[url(/home/intro/shade.webp)] bg-cover bg-center py-24 max-md:py-20 lg:landscape:motion-safe:hidden">
        <div className="wrapper">
          {heading}
          <ol className="mt-14 grid grid-cols-2 gap-x-10 gap-y-14 max-md:mt-10 max-md:grid-cols-1 max-md:gap-y-12">
            {t.items.map((a, i) => (
              <li key={i} className="aa-row">
                <div className="aspect-[4/3] overflow-hidden rounded-[1rem] bg-white/5">
                  <Img sizes="(max-width: 767px) 92vw, 46vw" src={images[i].src} alt={a.alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: images[i].position }} />
                </div>
                <span className="mt-5 block font-body text-sm text-neutral-400 tabular-nums">{pad(i + 1)}</span>
                <h3 className="mt-2 font-heading text-[2rem] leading-[1.1] font-light">{a.name}</h3>
                <p className="mt-3 max-w-[30rem] font-body text-[0.9375rem] leading-[1.6] text-white/70">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* the scene: wide landscape screens with motion */}
      <div className="aa-track hidden h-[800vh] lg:landscape:motion-safe:block">
        <div className="aa-stage sticky top-0 h-screen overflow-clip bg-[url(/home/intro/shade.webp)] bg-cover bg-center">
          <div className="aa-head absolute top-[14vh] left-0 z-2 w-[34vw] pl-20 max-xl:pl-12">{heading}</div>

          <div aria-hidden className="aa-puzzle absolute inset-0 origin-top-left">
            {PIECES.map((p, i) => (
              <div
                key={i}
                className="aa-piece absolute overflow-hidden rounded-[0.5rem] bg-white/5"
                style={{ left: `${p.left}vw`, top: `${p.top}vh`, width: `${p.width}vw`, height: `${p.height}vh` }}
              >
                <Img sizes={i === 0 ? `${FRAME.width}vw` : "20vw"} src={images[i].src} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: images[i].position }} />
              </div>
            ))}
          </div>

          <div className="aa-frame invisible absolute inset-0">
            <ul className="aa-slides absolute flex" style={{ left: `${FRAME.left}vw`, top: `${FRAME.top}vh`, gap: `${GAP}vw` }}>
              {t.items.map((a, i) => (
                <li
                  key={i}
                  className="aa-slide relative shrink-0 overflow-hidden rounded-[1.25rem] bg-white/5 shadow-[0_40px_90px_-40px_rgb(0_0_0/0.9)]"
                  style={{ width: `${FRAME.width}vw`, height: `${FRAME.height}vh` }}
                >
                  <Img sizes={`${FRAME.width}vw`} src={images[i].src} alt={a.alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: images[i].position }} />
                  <div className="aa-caption absolute inset-0 flex items-end bg-[linear-gradient(30deg,rgb(22_22_22/0.85)_0%,rgb(22_22_22/0.45)_35%,transparent_62%)] p-[3.5vw]">
                    <div className="max-w-[42vw]">
                      <p className="kicker text-white/70 tabular-nums">
                        {pad(i + 1)} / {pad(t.items.length)}
                      </p>
                      <h3 className="mt-4 font-heading text-[length:clamp(3rem,5.2vw,6rem)] leading-[1] font-light">{a.name}</h3>
                      <p className="mt-5 max-w-[28rem] font-body text-[1rem] leading-[1.65] text-white/85">{a.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <span aria-hidden className="absolute h-px w-32 bg-white/20" style={{ right: `${FRAME.left}vw`, top: `${FRAME.top + FRAME.height + 3}vh` }}>
            <span className="aa-progress absolute inset-0 origin-left scale-x-0 bg-white" />
          </span>
        </div>
      </div>
    </AboutAudienceMotion>
  );
}
