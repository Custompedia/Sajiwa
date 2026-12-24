import type { Dictionary } from "@/i18n/dictionaries";
import type { View } from "@/lib/cms/view";

/**
 * Says that a page was opened through the dashboard's Preview link: a draft,
 * or, once the link's hour is over, the live page. A small pill at the bottom,
 * above the floating buttons on phones; it never takes a click.
 */
export function PreviewBar({ preview, t }: { preview: View["preview"]; t: Dictionary["preview"] }) {
  if (!preview) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-950 flex justify-center max-lg:bottom-20">
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 rounded-[1.25rem] border border-white/20 bg-charcoal px-5 py-2.5 text-center text-[0.8125rem] leading-snug text-white shadow-[0_14px_34px_-14px_rgb(0_0_0/0.6)]">
        {preview === "draft" ? (
          <>
            <span className="font-semibold">{t.draft}</span>
            <span className="text-white/70">{t.note}</span>
          </>
        ) : (
          t.expired
        )}
      </p>
    </div>
  );
}
