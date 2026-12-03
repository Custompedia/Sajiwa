"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";

type Props = {
  label: string;
  rooms: { id: string; name: string }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The route's rail, desktop only: the room numbers stacked at the left edge,
 * the room you are in lit with its name running down beside the number.
 * It stays at mid-height while the rooms scroll by and leaves with the last
 * one. Its ink follows what is under it (cream over photos and black, black
 * over cream). Each number jumps to its room, gliding with the page's smooth
 * scroll; so do the route's links in the opening.
 */
export function ShowroomRail({ label, rooms }: Props) {
  const nav = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const el = nav.current!;
    const route = el.parentElement!;
    const articles = [...route.querySelectorAll<HTMLElement>(".sr-room")];
    const surfaces = [...route.querySelectorAll<HTMLElement>("[data-tone]")];
    const items = [...el.querySelectorAll<HTMLElement>("[data-i]")];
    let room = -1;
    let tone = "";

    const update = () => {
      const mid = window.innerHeight / 2;
      // the room whose top has passed the middle of the screen
      const next = Math.max(0, articles.findLastIndex((a) => a.getBoundingClientRect().top <= mid));
      // a photo counts once its doorway is wide open under the rail (a quarter down the screen); until then the surface before it shows there
      const under = surfaces.findLast((s) => s.getBoundingClientRect().top <= (s.dataset.tone === "photo" ? window.innerHeight * 0.25 : mid));
      const nextTone = under?.dataset.tone === "light" ? "light" : "dark";
      if (next !== room) {
        room = next;
        items.forEach((item) => item.toggleAttribute("data-on", Number(item.dataset.i) === room));
      }
      if (nextTone !== tone) el.dataset.tone = tone = nextTone;
    };
    const st = ScrollTrigger.create({ trigger: route, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update });
    update();

    // glide to a room from the rail or the opening's route, instead of the browser's jump
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#room-"]');
      const target = a && document.getElementById(a.getAttribute("href")!.slice(1));
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, "", `#${target.id}`);
      // a page offset, not the element: Lenis measures elements against its own position, which lags a jump made outside it
      if (lenis.current) lenis.current.scrollTo(target.getBoundingClientRect().top + window.scrollY, { duration: 1.6 });
      else target.scrollIntoView();
    };
    document.addEventListener("click", onClick);
    return () => {
      st.kill();
      document.removeEventListener("click", onClick);
    };
  }, [lenis]);

  return (
    <nav
      ref={nav}
      aria-label={label}
      data-tone="dark"
      className="group/rail pointer-events-none absolute inset-y-0 left-0 z-10 w-12 text-cream transition-colors duration-500 data-[tone=light]:text-ink max-lg:hidden xl:w-20"
    >
      <ol className="pointer-events-auto sticky top-[calc(50svh-9rem)] flex flex-col items-center">
        {rooms.map((room, i) => (
          <li key={room.id} className="flex flex-col items-center">
            {i > 0 && <span aria-hidden className="my-1.5 h-5 w-px bg-current opacity-30" />}
            <a
              href={`#room-${room.id}`}
              data-i={i}
              aria-label={`${pad(i + 1)} ${room.name}`}
              className="group/stop flex flex-col items-center gap-3 py-1 opacity-55 transition-opacity duration-500 hover:opacity-100 data-[on]:opacity-100"
            >
              <span className="text-[0.6875rem] font-medium tracking-[0.08em] tabular-nums">{pad(i + 1)}</span>
              {/* the name opens downwards for the room you are in, read bottom to top like a book spine */}
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-(--ease-sajiwa) group-data-[on]/stop:grid-rows-[1fr]">
                <span className="overflow-hidden">
                  <span className="block rotate-180 pb-1 text-[0.625rem] font-medium tracking-[0.22em] whitespace-nowrap uppercase [writing-mode:vertical-rl]">
                    {room.name}
                  </span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
