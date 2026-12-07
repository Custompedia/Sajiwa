"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type LenisRef = { current: Lenis | null };
const LenisContext = createContext<LenisRef>({ current: null });

/** Access the Lenis instance, e.g. to stop scrolling while the loader runs. */
export const useLenis = () => useContext(LenisContext);

let mounted = false;
/**
 * False while the first page of a visit hydrates, true for every page reached
 * by a client-side navigation after it. A page's opening animation can use it
 * to leave server-painted text alone on a hard load (no visible → hidden →
 * revealed flash) and play in full when the page is opened from a link.
 */
export const isClientNavigation = () => mounted;

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  // how the next path change was started: a link the guest clicked (with the hash it carries), or Back/Forward
  const clicked = useRef<{ path: string; hash: string } | null>(null);
  const popped = useRef<string | null>(null);

  useEffect(() => {
    mounted = true;
    const onClick = (e: MouseEvent) => {
      popped.current = null;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.origin !== window.location.origin) return;
      clicked.current = { path: a.pathname, hash: a.hash };
    };
    // the URL has already changed when popstate fires
    const onPop = () => {
      clicked.current = null;
      popped.current = window.location.pathname;
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    const unlisten = () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
    if (prefersReducedMotion()) return unlisten;

    // Same feel as the reference: long, floaty wheel smoothing, native touch.
    const lenis = new Lenis({ duration: 2, smoothWheel: true });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unlisten();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  /*
   * A new page opens at its top. Next.js only scrolls when the new page's
   * first element is out of view, and with the fixed header that element is
   * <main>, which is always in view, so a product opened from halfway down
   * the catalogue opened halfway down (often at the very bottom) too. Runs
   * before paint, and stops Lenis mid-glide, so the old position never shows.
   * Back/Forward keep the browser's restored position; a link to an anchor
   * (/projects#brand-astral) keeps its target. Both are read from the navigation
   * itself (the clicked link, the popstate that landed here), not from flags
   * that could outlive it: a Back between two anchors of one page used to
   * leave such a flag set, and the next product opened at the bottom.
   */
  useLayoutEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    const click = clicked.current?.path === pathname ? clicked.current : null;
    const traverse = !click && popped.current === pathname;
    clicked.current = popped.current = null;
    if (traverse || (click ? click.hash : window.location.hash)) return;
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
