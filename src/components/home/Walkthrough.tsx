import { LogogramOutline } from "@/components/brand/Logo";
import { Img } from "@/components/ui/Img";
import { WalkthroughMotion } from "./Walkthrough.motion";

type Props = { t: { heading: string; markers: string[] } };

// The showroom journey from the brief: the entrance hall, the round atrium,
// then the gallery rooms (Stone Gallery, Wood Room) and the glass-walled lounge.
// One empty interior per room, so the strip reads as the spaces themselves.
// Index-matched to walkthrough.markers in the dictionaries.
const STOPS = [
  "/home/walkthrough/arrival.webp",
  "/home/walkthrough/atrium.webp",
  "/home/walkthrough/stone-gallery.webp",
  "/home/walkthrough/wood-room.webp",
  "/home/walkthrough/lounge.webp",
];

/**
 * Port of the reference "Horizontal" section: the section pins, a strip of
 * showroom stops scrubs sideways (2× its overflow), marker labels travel with
 * it, outline logograms drift like the reference's clouds, and the heading
 * blurs away.
 */
export function Walkthrough({ t }: Props) {
  return (
    <WalkthroughMotion id="Walkthrough" className="relative bg-white">
      <div className="trigger relative h-svh overflow-hidden">
        <LogogramOutline className="drift-1 pointer-events-none absolute top-[8%] left-[55%] w-[34rem] text-neutral-400 opacity-25" />
        <LogogramOutline className="drift-2 pointer-events-none absolute top-[58%] left-[75%] w-[22rem] text-ink opacity-20" />
        <LogogramOutline className="drift-3 pointer-events-none absolute top-[20%] left-[105%] w-[28rem] text-neutral-400 opacity-20" />

        <h2 className="walk-heading hero pointer-events-none absolute top-[10%] left-20 z-0 text-ink uppercase max-xl:left-12 max-lg:top-[12%] max-md:top-[11%] max-md:left-5 max-md:text-[length:min(3.75rem,15vw)]">
          {t.heading}
        </h2>

        {/* will-change: scrubbed by fractions of a pixel per frame; without it the whole strip of photos is repainted every frame */}
        <div className="walk-strip absolute bottom-[8%] left-0 z-1 flex w-max will-change-transform items-end gap-8 pr-[10vw] pl-[42vw] max-lg:bottom-[9%] max-lg:pl-[30vw] max-md:bottom-[10%] max-md:gap-5 max-md:pr-[8vw] max-md:pl-[5vw]">
          {STOPS.map((src, i) => (
            <figure key={src} className="shrink-0">
              <div
                className={`h-[58vh] overflow-hidden rounded-[1.25rem] max-lg:h-[min(50svh,62vw)] max-md:h-auto max-md:rounded-2xl ${
                  i % 2 ? "aspect-[4/5] max-md:w-[min(62vw,32svh)]" : "aspect-[3/2] max-md:aspect-[5/4] max-md:w-[min(84vw,48svh)]"
                }`}
              >
                <Img sizes="(max-width: 768px) 90vw, 50vw" src={src} alt={t.markers[i]} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-4 flex items-center gap-3 text-ink max-md:mt-3">
                <span className="small text-neutral-600">0{i + 1}</span>
                <span className="h-px w-10 bg-neutral-400" />
                <span className="detail">{t.markers[i]}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="walk-cover absolute inset-y-0 right-0 z-3 w-full origin-right bg-white" />
      </div>
    </WalkthroughMotion>
  );
}
