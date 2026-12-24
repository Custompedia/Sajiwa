import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import type { Preview } from "@/lib/cms";
import { aboutCopy } from "@/lib/cms/copy";
import { framedPhoto } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { PreviewBar } from "@/components/page/PreviewBar";
import { AboutIntro } from "@/components/page/AboutIntro";
import { AboutStory } from "@/components/page/AboutStory";
import { AboutPurpose } from "@/components/page/AboutPurpose";
import { AboutBuilding } from "@/components/page/AboutBuilding";
import { AboutAudience } from "@/components/page/AboutAudience";
import { AboutClosing } from "@/components/page/AboutClosing";

/** Rendered on every visit from the CMS; see materials/page.tsx. */
export const instant = false;

/** The drafts this page can preview: its own settings. */
const shows = (p: Preview) => p.kind === "page" && p.ref === "about";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.aboutPage;
  const metadata = pageMetadata({ lang, page: "about", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * About, told after the launch post on Instagram (bysajiwa, Nov 2026) and
 * the brand guide, alternating white and black: what Sajiwa is, its name and
 * its mark (white) → every material has a role (black) → materials up close
 * (white) → who we work with (black) → the showroom (white, its collage
 * opening into a full-screen photo) → an invitation to visit (white), then
 * the black footer.
 */
export default async function AboutPage({ params, searchParams }: PageProps<"/[lang]/about">) {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { aboutPage: page, site, media } = snapshot;
  const p = aboutCopy(t.pages.about, page, lang);
  const hero = framedPhoto(page.hero.photo, media);
  const next = framedPhoto(page.closing.nextPhoto, media);

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <PageHero image={hero.src} position={hero.position} kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <AboutIntro t={p.intro} />
      <AboutStory t={p.background} images={[framedPhoto(page.story.portrait, media), framedPhoto(page.story.square, media)]} />
      <AboutPurpose t={p.purpose} />
      <AboutAudience t={p.audience} images={page.audience.items.map((a) => framedPhoto(a.photo, media))} />
      <AboutBuilding t={p.building} images={page.building.photos.map((x) => framedPhoto(x, media))} />
      <AboutClosing t={p.closing} visit={contactOf(site).whatsapp(site.booking.message[lang])} next={{ href: `/${lang}/materials`, title: site.nav.materials[lang], image: next.src, position: next.position }} />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
