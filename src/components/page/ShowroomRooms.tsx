import type { ReactNode } from "react";
import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { SaveToggle } from "@/components/moodboard/SaveToggle";
import { FRAME_BIG, FRAME_SMALL } from "./About.frames";
import { ChapterRail } from "./ChapterRail";
import { ShowroomRoomsMotion } from "./ShowroomRooms.motion";

/** How a room's photos are set out after its opening photo; each room has its own. */
export type RoomLayout = "frames" | "mosaic" | "slabs" | "panorama" | "lounge";

type Photo = { src: string; alt: string; position?: string };

export type Room = {
  id: string;
  layout: RoomLayout;
  name: string;
  text: string;
  /** [0] opens the chapter full-bleed; the rest are the layout's, in its order. */
  photos: Photo[];
  /** The pieces on display in this room, each with its page and moodboard labels. */
  products: { slug: string; name: string; meta: string; href: string; image: string; position?: string; save: { save: string; remove: string } }[];
};

type Props = {
  /** Name of the route (the rail's label). */
  route: string;
  /** Label over each room's pieces, e.g. "In this room". */
  inRoom: string;
  rooms: Room[];
};

type Tone = "dark" | "light";

/** Per-surface colours (globals.css): black carries cream text, cream carries ink. */
const TONE = {
  dark: { bg: "bg-charcoal text-cream", label: "text-taupe", line: "border-cream/15", hover: "hover:border-cream/50", accent: "group-hover/piece:text-terracotta-light", focus: "focus-visible:after:outline-cream" },
  light: { bg: "bg-cream text-ink", label: "text-taupe-dark", line: "border-taupe/30", hover: "hover:border-ink/40", accent: "group-hover/piece:text-terracotta", focus: "focus-visible:after:outline-ink" },
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The route through the showroom, one chapter per room in walking order.
 * Each chapter opens with its room full-bleed: the photo opens out of the
 * page like a doorway as you reach it, with the room's number and its name
 * set huge. Then the room itself, on black and cream in turn, in a layout of
 * its own (slanted frames, a mosaic, standing slabs, a panorama, a quiet
 * split), with its story and the pieces on display there, each linking to
 * its page and saveable to the moodboard. A slim rail on the left edge
 * (desktop) marks the room you are in and jumps between them.
 */
export function ShowroomRooms({ route, inRoom, rooms }: Props) {
  return (
    <ShowroomRoomsMotion id="rooms" className="relative">
      <h2 className="sr-only">{route}</h2>
      <ChapterRail label={route} prefix="room" items={rooms.map(({ id, name }) => ({ id, name }))} />
      {rooms.map((room, i) => {
        // the body alternates black / cream; the doorway opens out of the surface before it (cream for the first room, after the opening)
        const tone: Tone = i % 2 ? "light" : "dark";
        const c = TONE[tone];
        return (
          <article key={room.id} id={`room-${room.id}`} aria-labelledby={`room-${room.id}-name`} className="sr-room">
            <div className={`sr-threshold relative h-svh min-h-[36rem] overflow-hidden ${i % 2 ? "bg-charcoal" : "bg-cream"}`} data-tone="photo">
              <div className="sr-door absolute inset-0 overflow-hidden bg-charcoal">
                <Img
                  sizes="100vw"
                  src={room.photos[0].src}
                  alt={room.photos[0].alt}
                  style={room.photos[0].position ? { objectPosition: room.photos[0].position } : undefined}
                  className="sr-door-img absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-charcoal/25" />
                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-charcoal/75 to-transparent" />
                {/* keeps the rail legible over bright photos */}
                <div className="absolute inset-y-0 left-0 w-1/4 bg-linear-to-r from-charcoal/45 to-transparent max-lg:hidden" />
              </div>
              <div className="wrapper relative flex h-full flex-col justify-end pb-20 text-cream max-md:pb-16">
                <p className="sr-count small text-cream/85 tabular-nums">
                  {pad(i + 1)} / {pad(rooms.length)}
                </p>
                <h3 id={`room-${room.id}-name`} className="sr-name hero mt-5 max-w-[12ch] text-[length:clamp(3rem,10vw,11rem)] uppercase max-md:mt-3">
                  {room.name}
                </h3>
              </div>
            </div>

            <div className={`sr-body relative overflow-x-clip py-40 max-lg:py-28 max-md:py-20 ${c.bg}`} data-tone={tone}>
              {LAYOUTS[room.layout]({ room, pieces: <Pieces room={room} label={inRoom} tone={tone} wide={room.layout === "mosaic"} /> })}
            </div>
          </article>
        );
      })}
    </ShowroomRoomsMotion>
  );
}

/** The room's story, set as a statement that inks in as it is read. */
function Story({ text, className = "" }: { text: string; className?: string }) {
  return <p className={`sr-story font-heading text-[clamp(1.375rem,1.9vw,1.875rem)] leading-[1.4] font-light ${className}`}>{text}</p>;
}

/**
 * The pieces in the room: thumbnail, material and name, the whole chip one
 * link to the piece's page; the bookmark saves it without leaving.
 */
function Pieces({ room, label, tone, wide }: { room: Room; label: string; tone: Tone; wide?: boolean }) {
  const c = TONE[tone];
  return (
    <div className="sr-pieces mt-14 max-md:mt-10">
      <p className={`small flex items-baseline justify-between gap-6 border-b pb-4 uppercase ${c.label} ${c.line}`}>
        {label}
        <span className="tabular-nums">{pad(room.products.length)}</span>
      </p>
      <ul className={`mt-5 grid grid-cols-1 gap-3 ${wide ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {room.products.map((p) => (
          <li
            key={p.slug}
            className={`sr-piece group/piece relative flex items-center gap-4 rounded-2xl border p-2 pr-2.5 transition-colors duration-500 ${c.line} ${c.hover}`}
          >
            <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-cream-dark max-md:size-14">
              <Img
                sizes="64px"
                src={p.image}
                alt=""
                style={p.position ? { objectPosition: p.position } : undefined}
                className="h-full w-full object-cover transition-[scale] duration-700 ease-(--ease-sajiwa) group-hover/piece:scale-110"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[0.6875rem] tracking-[0.08em] uppercase ${c.label}`}>{p.meta}</span>
              <Link
                href={p.href}
                className={`mt-1 block font-heading text-[1.1875rem] leading-[1.15] transition-colors duration-500 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 ${c.accent} ${c.focus}`}
              >
                {p.name}
              </Link>
            </span>
            <span className="relative z-1 shrink-0">
              <SaveToggle slug={p.slug} labels={p.save} onCream={tone === "light"} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type LayoutProps = { room: Room; pieces: ReactNode };

/** A photo filling its box; `box` sets size, shape and position. */
function Shot({ photo, sizes, box, imgClass = "sr-shot" }: { photo: Photo; sizes: string; box: string; imgClass?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[1.25rem] bg-cream-dark/10 max-md:rounded-2xl ${box}`}>
      <Img
        sizes={sizes}
        src={photo.src}
        alt={photo.alt}
        style={photo.position ? { objectPosition: photo.position } : undefined}
        className={`${imgClass} absolute inset-0 h-full w-full object-cover`}
      />
    </div>
  );
}

/** Wave slab and veneer rack are portrait, the slab row is landscape. */
const SLAB_SIZES = ["(max-width: 1023px) 60vw, 32vw", "(max-width: 1023px) 120vw, 66vw", "(max-width: 1023px) 60vw, 32vw"];

const LAYOUTS: Record<RoomLayout, (p: LayoutProps) => ReactNode> = {
  /** Arrival: the story beside two slanted SAJIWA frames that overlap and drift apart. */
  frames: ({ room, pieces }) => (
    <div className="wrapper flex items-start justify-between gap-16 max-lg:flex-col max-lg:gap-20">
      <div className="w-[40%] max-lg:w-full max-lg:max-w-[36rem]">
        <Story text={room.text} />
        {pieces}
      </div>
      <div className="sr-frames relative w-[48%] pt-4 max-lg:w-full max-lg:max-w-[38rem] max-lg:self-end">
        <div className="sr-frame ml-auto aspect-[3/4] w-[74%]" data-depth="-2" data-lean="big" style={{ clipPath: FRAME_BIG.a }}>
          <Img
            sizes="(max-width: 1023px) 100vw, 70vw"
            src={room.photos[1].src}
            alt={room.photos[1].alt}
            style={room.photos[1].position ? { objectPosition: room.photos[1].position } : undefined}
            className="sr-shot h-full w-full object-cover"
          />
        </div>
        <div className="sr-frame relative -mt-[40%] aspect-square w-[52%]" data-depth="2" data-lean="small" style={{ clipPath: FRAME_SMALL.a }}>
          <Img
            sizes="(max-width: 1023px) 75vw, 38vw"
            src={room.photos[2].src}
            alt={room.photos[2].alt}
            style={room.photos[2].position ? { objectPosition: room.photos[2].position } : undefined}
            className="sr-shot h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  ),

  /** The Atrium: the story centred, then the room's views in an asymmetric mosaic, the pieces three across. */
  mosaic: ({ room, pieces }) => {
    const [, tree, descent, terrazzo, profiles, doors] = room.photos;
    const unit = "auto-rows-[clamp(9rem,14vw,14rem)] max-md:auto-rows-[38vw]";
    return (
      <div className="wrapper">
        <Story text={room.text} className="mx-auto max-w-[46rem] text-center" />
        <div className={`mt-24 grid grid-cols-12 gap-6 max-lg:gap-4 max-md:mt-14 max-md:grid-cols-2 max-md:gap-3 ${unit}`}>
          <Shot photo={tree} sizes="(max-width: 767px) 92vw, 58vw" box="col-span-7 row-span-2 max-md:col-span-2" />
          <Shot photo={terrazzo} sizes="(max-width: 767px) 46vw, 40vw" box="col-span-5 row-span-3 max-md:col-span-1 max-md:row-span-2" />
          <Shot photo={profiles} sizes="(max-width: 767px) 70vw, 60vw" box="col-span-4 row-span-2 max-md:col-span-1 max-md:row-span-1" />
          <Shot photo={doors} sizes="(max-width: 767px) 70vw, 60vw" box="col-span-3 row-span-2 max-md:col-span-1 max-md:row-span-1" />
          <Shot photo={descent} sizes="(max-width: 767px) 92vw, 40vw" box="col-span-5 row-span-1 max-md:col-span-2" />
        </div>
        <div className="mx-auto max-w-[72rem]">{pieces}</div>
      </div>
    );
  },

  /** Stone Gallery: the story and a wide view on one side; on the other, three tall photos standing like slabs. */
  slabs: ({ room, pieces }) => {
    const [, wave, slabs, veneer, bench] = room.photos;
    return (
      <div className="wrapper flex items-start justify-between gap-16 max-lg:flex-col max-lg:gap-16">
        <div className="w-[40%] max-lg:w-full max-lg:max-w-[36rem]">
          <Story text={room.text} />
          {pieces}
          <Shot photo={bench} sizes="(max-width: 1023px) 92vw, 36vw" box="mt-16 aspect-[16/10] max-md:mt-12" />
        </div>
        <div className="sr-slabs flex w-[52%] items-start gap-4 lg:sticky lg:top-[12svh] max-lg:w-full max-md:gap-2.5">
          {[wave, slabs, veneer].map((photo, k) => (
            <div key={photo.src} className={`sr-drift flex-1 ${["", "mt-[18%]", "mt-[7%]"][k]}`} data-depth={[-1.5, 2, -0.5][k]}>
              {/* a slab shows a tall slice of the photo: the file must be as wide as the slice is tall times the photo's ratio */}
              <Shot photo={photo} sizes={SLAB_SIZES[k]} box="sr-slab aspect-[1/2.5]" imgClass="sr-slab-img" />
            </div>
          ))}
        </div>
      </div>
    );
  },

  /** Wood Room: one long view that pans along the wall as you pass, then the story beside the doors. */
  panorama: ({ room, pieces }) => {
    const [, wall, doors] = room.photos;
    return (
      <div className="wrapper">
        <div className="sr-pan relative aspect-[21/9] overflow-hidden rounded-[1.25rem] max-md:aspect-[4/3] max-md:rounded-2xl">
          <Img
            sizes="(max-width: 767px) 120vw, 110vw"
            src={wall.src}
            alt={wall.alt}
            style={wall.position ? { objectPosition: wall.position } : undefined}
            className="sr-pan-img absolute inset-y-0 left-0 h-full w-[118%] max-w-none object-cover"
          />
        </div>
        <div className="mt-24 flex items-start justify-between gap-16 max-lg:mt-16 max-lg:flex-col max-lg:gap-14">
          <div className="w-[46%] max-lg:w-full max-lg:max-w-[36rem]">
            <Story text={room.text} />
            {pieces}
          </div>
          <Shot photo={doors} sizes="(max-width: 1023px) 92vw, 34vw" box="aspect-[4/5] w-[36%] max-lg:w-full max-lg:max-w-[30rem] max-lg:self-end" />
        </div>
      </div>
    );
  },

  /** Lounge: the story holds still while the room's corners go by beside it, two columns out of step. */
  lounge: ({ room, pieces }) => {
    const [, shelf, counter, fern, table] = room.photos;
    return (
      <div className="wrapper flex items-start justify-between gap-16 max-lg:flex-col max-lg:gap-16">
        <div className="w-[40%] max-lg:w-full max-lg:max-w-[36rem] lg:sticky lg:top-[16svh]">
          <Story text={room.text} />
          {pieces}
        </div>
        <div className="grid w-[52%] grid-cols-2 gap-6 max-lg:w-full max-md:gap-3">
          <div className="space-y-6 max-md:space-y-3">
            <Shot photo={shelf} sizes="(max-width: 1023px) 80vw, 50vw" box="aspect-[4/5]" />
            <Shot photo={fern} sizes="(max-width: 1023px) 80vw, 50vw" box="aspect-[3/4]" />
          </div>
          <div className="mt-[30%] space-y-6 max-md:space-y-3">
            <Shot photo={counter} sizes="(max-width: 1023px) 80vw, 50vw" box="aspect-[3/4]" />
            <Shot photo={table} sizes="(max-width: 1023px) 80vw, 50vw" box="aspect-[4/5]" />
          </div>
        </div>
      </div>
    );
  },
};
