import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { materialCard } from "@/lib/catalogue";
import { getCms } from "@/lib/cms";
import { visitTime } from "@/lib/cms/view";
import { PageShell } from "@/components/page/PageShell";
import { MoodboardBoard } from "@/components/moodboard/MoodboardBoard";

/** Rendered on every visit from the CMS; see materials/page.tsx. */
export const instant = false;

/** One piece from each of three materials, offered when the moodboard is empty; others stand in for one that is not live. */
const SUGGESTED = ["rust-veined-stone-slab", "perforated-timber-wall-panel", "pictorial-terrazzo-floor"];

/*
 * The guest's own list, kept in their browser: nothing here for search
 * engines, so the page is noindex and stays out of the sitemap (it is not in
 * PAGES).
 */
export async function generateMetadata({ params }: PageProps<"/[lang]/moodboard">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).moodboard;
  return { ...pageMetadata({ lang, page: "moodboard", title: meta.title, description: meta.description }), robots: { index: false, follow: true } };
}

/** My Moodboard (deck slides 29–30): the saved pieces, remove, and the whole list sent over WhatsApp. */
export default async function MoodboardPage({ params }: PageProps<"/[lang]/moodboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const pr = t.products;
  await visitTime();
  const cms = await getCms();
  const slugs = cms.materials.map((m) => m.slug);

  return (
    <PageShell lang={lang} t={t} cms={cms}>
      <MoodboardBoard
        t={t.moodboard}
        products={cms.materials.map((m) => materialCard(cms, lang, m))}
        complete={cms.source === "cms" && !cms.outage}
        suggested={[...new Set([...SUGGESTED.filter((s) => slugs.includes(s)), ...slugs])].slice(0, SUGGESTED.length)}
        labels={{ count: pr.count, countOne: pr.countOne, save: pr.saveCard, unsave: pr.unsaveCard }}
        catalogue={`/${lang}/materials`}
        whatsapp={cms.site.contact.whatsapp}
      />
    </PageShell>
  );
}
