"use client";

import { useEffect } from "react";

/**
 * Fetches lazy photos three screens before they scroll into view. A browser
 * starts a lazy image about 1250px ahead, which on a phone connection is
 * less time than a photo takes to download, so reveal animations opened on
 * empty frames. Switching an image to eager starts its download at once.
 * Photos further away stay lazy, and so do photos with no box (hidden at
 * this width), which are never fetched.
 */
export function PhotoWarmup() {
  useEffect(() => {
    // someone who asked their browser to save data keeps the browser's own, shorter distance
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;

    const watched = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLImageElement).loading = "eager";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "300% 100%" },
    );
    const watch = () => {
      for (const img of document.querySelectorAll('img[loading="lazy"]')) {
        if (watched.has(img)) continue;
        watched.add(img);
        io.observe(img);
      }
    };

    // pages and lists change after navigation and filtering: look again shortly after the DOM settles
    let timer = 0;
    const mutations = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(watch, 200);
    });
    const start = () => {
      watch();
      mutations.observe(document.body, { childList: true, subtree: true });
    };
    // after the first screen has loaded, so the warm-up never competes with it
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
      mutations.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
