import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { FAMILY_IDS, PRODUCTS } from "@/lib/products";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { BigStatement } from "@/components/page/BigStatement";
import { MaterialsCatalogue } from "@/components/page/MaterialsCatalogue";
import { materialsCardData } from "@/components/page/MaterialsCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/materials">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.materials;
  return pageMetadata({ lang, page: "materials", title: meta.title, description: meta.description });
}

/** Materials: hero → opener → the catalogue (filter + every piece, each opening its own page) → book a visit. */
export default async function MaterialsPage({ params }: PageProps<"/[lang]/materials">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.materials;
  const pr = t.products;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/materials/catalogue-hero.webp"
        position="30% 50%"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#catalogue", label: p.hero.cta }}
      />
      <BigStatement
        id="Intro"
        kicker={p.intro.kicker}
        title={p.intro.title}
        text={p.intro.text}
        link={{ href: `/${lang}/brands`, label: p.intro.link }}
      />
      <MaterialsCatalogue
        id="catalogue"
        filters={[{ id: "all", label: pr.all }, ...t.materials.items.map((f, i) => ({ id: FAMILY_IDS[i], label: f.name }))]}
        products={pr.items.map((item, i) => ({
          ...materialsCardData(t, lang, i),
          category: FAMILY_IDS[PRODUCTS[i].family],
          text: item.text,
          ask: { href: whatsappHref(pr.message.replace("{product}", item.name)), label: pr.cta },
        }))}
        t={pr}
      />
      <BigStatement
        id="Visit"
        tone="taupe"
        kicker={p.closing.kicker}
        title={p.closing.title}
        text={p.closing.text}
        link={{ href: whatsappHref(t.whatsapp.message), label: p.closing.cta, external: true }}
      />
    </PageShell>
  );
}
