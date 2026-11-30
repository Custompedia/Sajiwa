import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { whatsappHref } from "@/lib/contact";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CtaSection } from "@/components/page/CtaSection";
import { FeatureSection } from "@/components/home/FeatureSection";
import { OptionsSection } from "@/components/home/OptionsSection";
import { Walkthrough } from "@/components/home/Walkthrough";

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=SAJIWA+BSB+City+Semarang";

const SPACES = [
  "/home/dim/entrance.webp",
  "/home/dim/atrium-stairs.webp",
  "/home/dim/stone-gallery.webp",
  "/home/dim/material-library.webp",
  "/home/dim/meeting-room.webp",
];

export async function generateMetadata({ params }: PageProps<"/[lang]/showroom">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.showroom;
  return pageMetadata({ lang, page: "showroom", title: meta.title, description: meta.description });
}

/** Showroom: feature → five spaces → walkthrough → visit info. */
export default async function ShowroomPage({ params }: PageProps<"/[lang]/showroom">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.showroom;
  const book = whatsappHref(t.whatsapp.message);

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/atrium-stairs.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
        cta={{ href: book, label: t.whatsapp.label, external: true }}
      />
      <FeatureSection
        id="Showroom"
        background="/home/showroom/gallery.webp"
        card="/home/intro/lobby.webp"
        kicker={t.showroomFeature.kicker}
        heading={p.featureHeading}
        description={t.showroomFeature.description}
        cta={{ href: "#Visit", label: p.featureCta }}
        flip
      />
      <OptionsSection
        id="ShowroomOptions"
        items={t.showroomOptions.items.map((it, i) => ({ ...it, image: SPACES[i] }))}
        bigTitle={p.spacesTitle}
        stat={t.showroomOptions.stat}
        cta={{ href: book, label: t.showroomOptions.cta, external: true }}
      />
      <Walkthrough t={t.walkthrough} />
      <CtaSection
        id="Visit"
        tone="dark"
        image="/home/values/exterior-side.webp"
        imageAlt="SAJIWA showroom, BSB City Semarang"
        kicker={p.visit.kicker}
        heading={p.visit.heading}
        description={p.visit.description}
        details={[
          { label: p.visit.labels.address, value: p.visit.address },
          { label: p.visit.labels.hours, value: p.visit.hours },
          { label: p.visit.labels.contact, value: "WhatsApp +62 822-6039-3160" },
        ]}
        primary={{ href: book, label: t.whatsapp.label, external: true }}
        secondary={{ href: MAPS_URL, label: p.visit.directions, external: true }}
      />
    </PageShell>
  );
}
