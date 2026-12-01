import { Img } from "@/components/ui/Img";
import { Logogram } from "@/components/brand/Logo";
import { ShowroomRoomsMotion } from "./ShowroomRooms.motion";

export type Room = {
  name: string;
  /** Two short sentences about the room. */
  text: string;
  /** A multiple of three: each three make one row (lead photo + a stacked pair). */
  photos: { src: string; alt: string; position?: string }[];
  /** Product pages for what can be seen in the photos. */
  products: { name: string; href: string }[];
};

type Props = {
  id: string;
  kicker: string;
  /** Label above the product links, e.g. "In this room". */
  inRoom: string;
  rooms: Room[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The showroom tour, one room after another on a dark gallery wall. Each room
 * follows the reference's statement grid (huge uppercase name on the left, two
 * sentences and the product links in the right column, bottoms level), then
 * its photos: a lead photo with a stacked pair beside it, the side swapping
 * from row to row so the page alternates left/right. On phones the photos
 * become one swipeable row.
 */
export function ShowroomRooms({ id, kicker, inRoom, rooms }: Props) {
  // page-wide index of each room's first photo row, so the lead side keeps alternating across rooms
  const firstRow = rooms.map((_, i) => rooms.slice(0, i).reduce((n, r) => n + r.photos.length / 3, 0));
  return (
    <ShowroomRoomsMotion id={id} className="relative bg-charcoal py-40 text-cream max-md:py-24">
      <div className="wrapper">
        <p className="kicker text-terracotta-light">{kicker}</p>
        {rooms.map((room, i) => (
          <article key={room.name} className="sr-room mt-16 [&+&]:mt-40 max-md:mt-10 max-md:[&+&]:mt-24">
            <div className="flex items-end justify-between gap-12 max-lg:flex-col max-lg:items-start max-lg:gap-8">
              <div className="w-[66%] max-lg:w-full">
                <p className="sr-fade small mb-6 tabular-nums text-cream/55 max-md:mb-4">
                  {pad(i + 1)} / {pad(rooms.length)}
                </p>
                <h2 className="sr-title hero text-[length:min(8.5rem,7.6vw)] leading-[0.92] uppercase max-lg:text-[length:min(5rem,12vw)]">
                  {room.name}
                </h2>
              </div>
              <div className="w-[26%] pb-2 max-xl:w-[30%] max-lg:w-full max-lg:max-w-[30rem] max-lg:pb-0">
                <p className="sr-fade paragraph text-cream/80">{room.text}</p>
                <div className="sr-fade mt-8">
                  <p className="small flex items-center gap-3 uppercase text-cream/55">
                    <Logogram aria-hidden title="" className="h-3.5 w-auto shrink-0" />
                    {inRoom}
                  </p>
                  <ul className="mt-5 space-y-3">
                    {room.products.map((p) => (
                      <li key={p.href} className="leading-[1.9] text-balance">
                        {/* the accent text link, underlined per line so a long name can wrap */}
                        <a
                          href={p.href}
                          className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-right-bottom bg-no-repeat pb-[0.4em] font-body text-[0.8125rem] font-medium tracking-[0.2em] text-terracotta-light uppercase [box-decoration-break:clone] transition-[background-size] duration-600 ease-(--ease-sajiwa) hover:bg-[length:0%_1px]"
                        >
                          {p.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <ul className="sr-gallery mt-16 grid grid-cols-3 gap-6 max-lg:mt-12 max-lg:gap-4 max-md:-mx-5 max-md:mt-10 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:gap-3 max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none]">
              {room.photos.map((photo, k) => {
                const r = Math.floor(k / 3);
                const slot = k % 3;
                const flip = (firstRow[i] + r) % 2 === 1;
                const lead = slot === 0;
                const gridRow = lead ? `${r * 2 + 1} / span 2` : `${r * 2 + slot}`;
                const gridColumn = lead ? (flip ? "2 / span 2" : "1 / span 2") : flip ? "1" : "3";
                return (
                  <li
                    key={photo.src}
                    className={`sr-photo group relative overflow-hidden rounded-[1.25rem] bg-taupe-dark max-md:aspect-[4/3] max-md:w-[84vw] max-md:shrink-0 max-md:snap-start ${
                      lead ? "" : "md:aspect-[3/2]"
                    }`}
                    style={{ gridRow, gridColumn }}
                  >
                    <Img
                      sizes={lead ? "(max-width: 767px) 84vw, 62vw" : "(max-width: 767px) 84vw, 30vw"}
                      src={photo.src}
                      alt={photo.alt}
                      className="sr-img absolute inset-0 h-full w-full object-cover transition-[scale] duration-1000 ease-(--ease-sajiwa) group-hover:scale-[1.03]"
                      style={{ objectPosition: photo.position }}
                    />
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </ShowroomRoomsMotion>
  );
}
