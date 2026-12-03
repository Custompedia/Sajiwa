import type { Dictionary } from "@/i18n/dictionaries";
import { Img } from "@/components/ui/Img";
import { Kicker, Mixed } from "./About.parts";
import { ShowroomOpeningMotion } from "./ShowroomOpening.motion";

type Props = {
  t: Dictionary["pages"]["showroom"]["opening"];
  /** The rooms in walking order; each links to its chapter (#room-<id>). */
  rooms: { id: string; name: string; photo: { src: string; position?: string } }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The gallery in one statement on cream, then the route: the five rooms in
 * the order you walk them, each a photo and a name that jumps to its
 * chapter. On phones the route is a list of rows.
 */
export function ShowroomOpening({ t, rooms }: Props) {
  return (
    <ShowroomOpeningMotion id="place" className="relative bg-cream pt-40 pb-36 text-ink max-lg:pt-28 max-lg:pb-28 max-md:pt-20 max-md:pb-20">
      <div className="wrapper flex flex-col items-center text-center">
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="so-title heading-1 mt-8 max-w-[14ch] text-[length:min(8rem,8.4vw)] leading-[0.98] max-lg:text-[length:min(5.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
          <Mixed text={t.title} />
        </h2>
        <p className="so-statement mt-14 max-w-[46rem] font-heading text-[clamp(1.375rem,2.1vw,2.125rem)] leading-[1.35] font-light max-md:mt-10">{t.text}</p>
      </div>

      <div className="wrapper mt-32 max-lg:mt-24 max-md:mt-16">
        <p className="so-label small text-center uppercase text-taupe-dark max-md:text-left">{t.route}</p>
        <ol className="mt-10 grid grid-cols-5 gap-6 max-lg:gap-4 max-md:mt-6 max-md:grid-cols-1 max-md:gap-0 max-md:border-t max-md:border-taupe/30">
          {rooms.map((room, i) => (
            <li key={room.id} className="so-room max-md:border-b max-md:border-taupe/30">
              <a href={`#room-${room.id}`} className="group flex flex-col focus-visible:outline-offset-4 max-md:flex-row max-md:items-center max-md:gap-5 max-md:py-4">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-cream-dark max-md:aspect-square max-md:w-18 max-md:shrink-0 max-md:rounded-xl">
                  <Img
                    sizes="(max-width: 767px) 72px, 20vw"
                    src={room.photo.src}
                    alt=""
                    style={room.photo.position ? { objectPosition: room.photo.position } : undefined}
                    className="so-img h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.05]"
                  />
                </span>
                <span className="mt-5 flex items-baseline gap-3 max-md:mt-0">
                  <span className="small text-taupe-dark tabular-nums">{pad(i + 1)}</span>
                  <span className="font-heading text-[clamp(1.375rem,1.8vw,1.875rem)] leading-[1.1] font-light transition-colors duration-500 group-hover:text-terracotta max-md:text-[1.5rem]">
                    {room.name}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </ShowroomOpeningMotion>
  );
}
