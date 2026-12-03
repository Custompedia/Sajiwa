"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** The bottom band of the screen the floating controls sit in. */
const BAND = "-82% 0px 0px 0px";

/**
 * True while a block marked `data-book-avoid` (a product's actions, the
 * moodboard's send button) passes through the bottom band of the screen, below
 * 1024px or, with `everywhere`, at every width. The floating controls (Book a
 * Visit, the moodboard, the narration) step aside then: those blocks carry
 * their own buttons, which the floating ones would cover.
 */
export function useStepAside({ everywhere = false } = {}) {
  const pathname = usePathname();
  const [aside, setAside] = useState(false);

  useEffect(() => {
    const blocks = document.querySelectorAll("[data-book-avoid]");
    const narrow = window.matchMedia(everywhere ? "all" : "(max-width: 1023.98px)");
    if (!blocks.length) return;
    const inBand = new Set<Element>();
    const update = () => setAside(narrow.matches && inBand.size > 0);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target)));
        update();
      },
      { rootMargin: BAND },
    );
    blocks.forEach((b) => io.observe(b));
    narrow.addEventListener("change", update);
    return () => {
      io.disconnect();
      narrow.removeEventListener("change", update);
      setAside(false);
    };
  }, [pathname, everywhere]);

  return aside;
}
