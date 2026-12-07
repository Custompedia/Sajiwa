import { Logogram } from "@/components/brand/Logo";
import { PillButton } from "@/components/ui/PillButton";
import { defaultLocale } from "@/i18n/config";

/**
 * The 404 page: one black screen with the mark, the number and the way home.
 * No header and no footer. It is in English, the language every visitor
 * starts in: a page that does not exist has no language of its own.
 */
export function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-charcoal bg-[radial-gradient(ellipse_65%_70%_at_28%_40%,rgb(255_255_255/0.1),transparent_72%)] px-5 py-24 text-center text-white">
      <Logogram className="w-12 max-md:w-10" />
      <p className="kicker mt-14 text-white max-md:mt-10">Page not found</p>
      <h1 className="mt-7 font-heading text-[length:clamp(7rem,22vw,16rem)] leading-none font-light tracking-[-0.02em] max-md:mt-5">404</h1>
      <p className="paragraph mt-5 max-w-sm text-white/75 max-md:mt-4">The page you are looking for has moved or no longer exists.</p>
      <PillButton href={`/${defaultLocale}`} tone="light" className="mt-12 max-md:mt-10">
        Back to home
      </PillButton>
    </main>
  );
}
