import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CtaSection } from "@/components/page/CtaSection";
import { BrandList } from "@/components/home/BrandList";
import { Materials } from "@/components/home/Materials";

export async function generateMetadata({ params }: PageProps<"/[lang]/brands">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.brands;
  return pageMetadata({ lang, page: "brands", title: meta.title, description: meta.description });
}

/** Brands & Materials: the 12 brands → material accordion → e-catalogue request. */
export default async function BrandsPage({ params }: PageProps<"/[lang]/brands">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.brands;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/material-library.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: "#catalogue", label: p.hero.cta }}
      />
      <BrandList lang={lang} t={t.brandList} />
      <Materials t={{ ...t.materials, cta: p.materialsCta }} ctaHref="#catalogue" />
      <CtaSection
        id="catalogue"
        tone="dark"
        image="/home/materials/samples.webp"
        kicker={p.catalogue.kicker}
        heading={p.catalogue.heading}
        description={p.catalogue.description}
        details={p.catalogue.details}
        primary={{ href: whatsappHref(p.catalogue.message), label: p.catalogue.cta, external: true }}
        secondary={{ href: whatsappHref(t.whatsapp.message), label: p.catalogue.secondary, external: true }}
      />
    </PageShell>
  );
}
