import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import { PageShell } from "@/components/page/PageShell";
import { materialsCardData } from "@/components/page/MaterialsCard";
import { MoodboardBoard } from "@/components/moodboard/MoodboardBoard";

/** One piece from each of three materials, offered when the moodboard is empty. */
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

  return (
    <PageShell lang={lang} t={t}>
      <MoodboardBoard
        t={t.moodboard}
        products={PRODUCTS.map((p, i) => ({ ...materialsCardData(t, lang, i), slug: p.slug }))}
        suggested={SUGGESTED}
        labels={{ count: pr.count, countOne: pr.countOne, save: pr.saveCard, unsave: pr.unsaveCard }}
        catalogue={`/${lang}/materials`}
      />
    </PageShell>
  );
}
