"use client";

import { whatsappHref } from "@/lib/contact";
import { useStepAside } from "./useStepAside";

/**
 * "Book a Visit", on every page: on desktop a vertical tab on the right edge
 * (it takes the place of the reference's "Site of the Day" ribbon); below
 * 1024px a compact pill in the bottom-right corner. Opens WhatsApp directly
 * (no booking page).
 *
 * Below 1024px the pill slides off the right edge while a block that carries
 * its own buttons passes under it (see useStepAside). On a product page,
 * where the narration bar takes the bottom edge, it shrinks to a round icon
 * button beside the bar.
 */
export function WhatsAppButton({ label, message }: { label: string; message: string }) {
  const aside = useStepAside();

  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`group fixed z-700 flex items-center border border-cream/40 bg-terracotta text-cream shadow-[0_10px_30px_-12px_rgb(0_0_0/0.55)] transition-[background-color,padding,translate,opacity] duration-500 ease-(--ease-sajiwa) hover:bg-charcoal focus-visible:outline-charcoal focus-visible:ring-6 focus-visible:ring-cream max-lg:right-[max(1rem,env(safe-area-inset-right))] max-lg:bottom-[max(1rem,env(safe-area-inset-bottom))] max-lg:h-12 max-lg:gap-2.5 max-lg:rounded-full max-lg:pr-5 max-lg:pl-4 max-md:h-11 max-lg:[body:has(.listen-bar)_&]:size-[3.625rem] max-lg:[body:has(.listen-bar)_&]:justify-center max-lg:[body:has(.listen-bar)_&]:p-0 lg:top-1/2 lg:right-0 lg:-translate-y-1/2 lg:flex-col lg:gap-4 lg:rounded-l-md lg:px-3 lg:pt-4 lg:pb-5 lg:hover:pr-4 ${
        aside ? "pointer-events-none translate-x-[calc(100%+1.5rem)] opacity-0" : ""
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor" aria-hidden>
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.84 9.84 0 0 0 12.04 2Zm5.8 14.16c-.24.69-1.42 1.32-1.95 1.37-.5.05-1.13.07-1.83-.11-.42-.13-.96-.31-1.65-.6-2.9-1.25-4.79-4.17-4.94-4.36-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.57-.36.77-.36h.55c.18 0 .42-.07.65.5.24.57.82 1.99.89 2.13.07.15.12.32.02.51-.1.2-.15.32-.29.49l-.44.51c-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.45.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.69-.17 1.37Z" />
      </svg>
      <span className="kicker text-[0.6875rem] whitespace-nowrap max-lg:[body:has(.listen-bar)_&]:hidden lg:rotate-180 lg:text-sm lg:[writing-mode:vertical-rl]">{label}</span>
    </a>
  );
}
