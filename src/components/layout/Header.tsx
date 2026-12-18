"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import { Logogram, Logotype } from "@/components/brand/Logo";
import { locales } from "@/i18n/config";

type Props = { lang: string; nav: Record<string, string> };

const BAR_H = 56; // px, closed pill height

/**
 * Fixed header like the reference: a centred glass pill (menu · logogram ·
 * language). Opening the menu grows the pill itself downward into a glass card
 * with the links centred inside. Hides on scroll down, returns on scroll up.
 */
export function Header({ lang, nav }: Props) {
  const scope = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();

  useEffect(() => {
    let last = window.scrollY;
    let wasHidden = false;
    const onScroll = () => {
      const y = window.scrollY;
      const hide = y > last && y > 200;
      last = y;
      // this runs on every scroll frame; only touch React when the answer changes
      if (hide !== wasHidden) setHidden((wasHidden = hide));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { contextSafe } = useGSAP({ scope });

  const toggle = contextSafe(() => {
    const el = ".menu-card";
    const next = !open;
    setOpen(next);
    gsap.killTweensOf([el, ".menu-item", ".menu-foot"]);
    if (next) {
      lenis.current?.stop();
      const target = Math.min(window.innerHeight - 48, 760);
      // The links are laid out at the open size up front, so the growing card only
      // uncovers them: tied to the animated height they slid down ~100px while fading in.
      gsap.set("#site-menu", { height: target - BAR_H });
      // From the current height, so reopening mid-close carries on instead of snapping shut.
      gsap.to(el, { height: target, borderRadius: 32, duration: 0.85, ease: "power3.inOut" });
      gsap.fromTo(".menu-item", { yPercent: 110 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.7, delay: 0.35, ease: "power3.out" });
      gsap.fromTo(".menu-foot", { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.6 });
    } else {
      lenis.current?.start();
      // the links are leaving the tab order: a focused one would strand focus in the hidden menu
      // from the focused link's own header: Next.js keeps visited pages (each with a header) hidden in the document
      const menu = document.activeElement?.closest("#site-menu");
      menu?.closest("header")?.querySelector<HTMLButtonElement>('[aria-controls="site-menu"]')?.focus();
      gsap.to(".menu-item, .menu-foot", { opacity: 0, duration: 0.25 });
      gsap.to(el, { height: BAR_H, borderRadius: 28, duration: 0.7, delay: 0.1, ease: "power3.inOut" });
    }
  });

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && toggle();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, toggle]);

  const switchTo = (l: string) => pathname.replace(/^\/(en|id)(?=\/|$)/, `/${l}`) || `/${l}`;
  const links = [
    ["home", `/${lang}`],
    ["about", `/${lang}/about`],
    ["materials", `/${lang}/materials`],
    ["projects", `/${lang}/projects`],
    ["events", `/${lang}/events`],
    ["careers", `/${lang}/careers`],
  ] as const;

  return (
    <header ref={scope}>
      {/* click-away layer */}
      <div
        aria-hidden
        onClick={() => open && toggle()}
        className={`fixed inset-0 z-890 bg-charcoal/25 transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div
        className={`fixed inset-x-0 top-6 z-900 flex justify-center px-4 transition-transform duration-700 ease-(--ease-sajiwa) max-md:top-3 max-md:px-3 ${
          hidden && !open ? "-translate-y-[150%]" : "translate-y-0"
        }`}
      >
        <div
          style={{ height: BAR_H, borderRadius: 28 }}
          className="menu-card relative w-[40rem] max-w-full overflow-hidden border border-white/12 bg-charcoal/55 text-white shadow-[0_10px_40px_-14px_rgba(0,0,0,0.5)] backdrop-blur-xl [transform:translateZ(0)]"
        >
          {/* bar */}
          <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center pr-2 pl-6 max-md:pl-4">
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="site-menu"
              className="kicker flex h-11 items-center gap-4 justify-self-start text-[0.7rem] max-md:-ml-1 max-md:pl-1"
            >
              <span className="flex w-8 flex-col gap-1.5">
                <span className={`h-px bg-current transition-transform duration-500 ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
                <span className={`h-px bg-current transition-transform duration-500 ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
              </span>
              <span className="max-[380px]:sr-only">{open ? nav.close : nav.menu}</span>
            </button>
            <Link href={`/${lang}`} aria-label={nav.homeLabel} className="flex h-11 items-center px-2 text-neutral-400 transition-colors hover:text-terracotta-light">
              <Logogram className="h-8 w-auto max-md:h-7" />
            </Link>
            <div className="flex h-10 items-center gap-1 justify-self-end rounded-full border border-white/30 px-1.5 max-md:h-9">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={switchTo(l)}
                  // the catalogue keeps its filter in the hash (written with replaceState, so read it at click time)
                  onNavigate={(e) => {
                    if (!window.location.hash) return;
                    e.preventDefault();
                    router.push(switchTo(l) + window.location.hash);
                  }}
                  className={`small relative flex h-7 min-w-9 items-center justify-center rounded-full px-2 uppercase transition-colors before:absolute before:-inset-y-2 before:inset-x-0 ${
                    l === lang ? "bg-white text-ink focus-visible:outline-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {l}
                </Link>
              ))}
            </div>
          </div>

          {/* dropdown card content */}
          <nav id="site-menu" aria-hidden={!open} className="flex flex-col items-center justify-between px-6 pt-6 pb-8">
            <Logotype className="menu-foot h-6 w-auto text-neutral-400 opacity-0" />
            <ul className="flex flex-col items-center gap-1">
              {links.map(([key, href]) => {
                const current = pathname === href || (key !== "home" && pathname.startsWith(href));
                return (
                  <li key={key} className="overflow-hidden">
                    <Link
                      href={href}
                      onClick={() => open && toggle()}
                      tabIndex={open ? 0 : -1}
                      className={`menu-item block py-1 text-center font-heading text-[2.4rem] leading-[1.15] opacity-0 transition-colors duration-300 max-md:text-[2rem] ${
                        current ? "text-white italic" : "text-white/70 hover:text-white"
                      }`}
                    >
                      {nav[key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="menu-foot small text-center text-white/60 opacity-0">BSB City · Semarang</p>
          </nav>
        </div>
      </div>
    </header>
  );
}
