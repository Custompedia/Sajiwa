import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { INSTAGRAM_URL, whatsappHref } from "@/lib/contact";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { CtaSection } from "@/components/page/CtaSection";
import { EventRecap } from "@/components/page/EventRecap";
import { Events } from "@/components/home/Events";

export async function generateMetadata({ params }: PageProps<"/[lang]/events">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.events;
  return pageMetadata({ lang, page: "events", title: meta.title, description: meta.description });
}

/** Talks & Events: featured event (4:5 poster) → past event recap → follow along. */
export default async function EventsPage({ params }: PageProps<"/[lang]/events">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.pages.events;

  return (
    <PageShell lang={lang} t={t}>
      <PageHero
        image="/home/dim/meeting-room.webp"
        kicker={p.hero.kicker}
        title={p.hero.title}
        description={p.hero.description}
      />
      <Events t={{ ...t.events, cta: p.pastCta }} ctaHref="#Recap" />
      <EventRecap t={p.recap} images={["/home/dim/conversation.webp", "/home/dim/consultation.webp"]} />
      <CtaSection
        id="Follow"
        image="/home/dim/experience-corridor.webp"
        kicker={p.follow.kicker}
        heading={p.follow.heading}
        description={p.follow.description}
        primary={{ href: INSTAGRAM_URL, label: p.follow.cta, external: true }}
        secondary={{ href: whatsappHref(p.follow.message), label: p.follow.secondary, external: true }}
        flip
      />
    </PageShell>
  );
}
