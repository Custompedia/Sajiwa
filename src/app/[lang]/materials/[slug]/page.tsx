import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import { aboutLead } from "@/lib/brands";
import { catalogueLinks, groupLabel, logoOf, materialCard } from "@/lib/catalogue";
import type { Preview, Snapshot } from "@/lib/cms";
import { photoPosition } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { rowPhoto } from "@/lib/projects";
import { paragraphs, SPEC_KEYS, type MaterialContent } from "@shared/content";
import { PageShell } from "@/components/page/PageShell";
import { PreviewBar } from "@/components/page/PreviewBar";
import { MaterialsProduct } from "@/components/page/MaterialsProduct";
import { MaterialsRelated } from "@/components/page/MaterialsRelated";

/*
 * Rendered on every visit from the CMS, like the project pages: a new piece has its page as soon as it is published.
 * It calls notFound() for unknown slugs (the 404 status itself is set in src/proxy.ts), so it opts out of the
 * instant-navigation check. No generateStaticParams on purpose: see events/[slug]/page.tsx.
 */
export const instant = false;

async function load({ params, searchParams }: PageProps<"/[lang]/materials/[slug]">) {
  const { lang, slug } = await params;
  const { snapshot, preview } = await getView(searchParams, (p: Preview) => p.kind === "material" && p.ref === slug);
  const material = snapshot.materials.find((m) => m.slug === slug);
  if (!hasLocale(lang) || !material) return null;
  return { lang, material, snapshot, preview };
}

export async function generateMetadata(props: PageProps<"/[lang]/materials/[slug]">): Promise<Metadata> {
  const data = await load(props);
  if (!data) return {};
  const { lang, material, preview } = data;
  const metadata = pageMetadata({ lang, page: `materials/${material.slug}`, title: `${material.title[lang]} - SAJIWA`, description: material.text[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * Up to three more of the same material and up to three by the same brand,
 * starting after this piece so each page shows a different set; topped up
 * from the rest of the showroom when the material has fewer than three.
 * `sameGroup` is false once anything but the material's own pieces is in.
 */
function related(material: MaterialContent, snapshot: Snapshot, lang: Locale) {
  const { materials } = snapshot;
  const n = materials.length;
  const index = materials.indexOf(material);
  const after = Array.from({ length: n - 1 }, (_, k) => materials[(index + 1 + k) % n]);
  const group = after.filter((m) => m.group === material.group).slice(0, 3);
  const maker = material.brand ? after.filter((m) => m.brand === material.brand && !group.includes(m)).slice(0, 3) : [];
  const picked = [...group, ...maker];
  const rest = after.filter((m) => !picked.includes(m)).slice(0, Math.max(0, 3 - picked.length));
  return { cards: [...picked, ...rest].map((m) => materialCard(snapshot, lang, m)), sameGroup: maker.length + rest.length === 0 };
}

/** One piece: title and photos → the article (description, story, specifications) → actions → more pieces; the narration floats. */
export default async function MaterialPage(props: PageProps<"/[lang]/materials/[slug]">) {
  const data = await load(props);
  if (!data) notFound();
  const { lang, material, snapshot, preview } = data;
  const { media, materialsPage } = snapshot;
  const t = await getDictionary(lang);
  const pr = t.products;
  const name = material.title[lang];
  const group = groupLabel(snapshot, material.group, lang);
  const maker = snapshot.brands.find((b) => b.slug === material.brand);
  const catalogue = `/${lang}/materials`;
  const fill = (s: string) => s.replace("{product}", name);
  // the link lets the team see which piece the guest means without asking (deck slide 18)
  const say = (message: string) => contactOf(snapshot.site).whatsapp(`${fill(message)}\n${SITE_URL}/${lang}/materials/${material.slug}`);
  const more = related(material, snapshot, lang);
  // a draft without photos yet still opens: one grey tile
  const photos = material.photos.length ? material.photos : [{ id: "", alt: { en: "", id: "" }, focus: { x: 50, y: 50 } }];

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <MaterialsProduct
        photos={photos.map((photo, i) => {
          const { src, alt } = rowPhoto(photo, i, name, lang, media, t.pages.projects.detail.photoAlt);
          return { src, alt, position: photoPosition(photo.focus) };
        })}
        galleryLabels={{ list: fill(pr.galleryLabel), count: pr.gallery, enlarge: pr.enlarge, close: pr.close, prev: pr.prev, next: pr.next }}
        name={name}
        breadcrumb={{
          label: pr.breadcrumb,
          items: [{ href: catalogue, label: snapshot.site.nav.materials[lang] }, ...(group ? [{ label: group }] : []), ...(maker ? [{ href: `/${lang}/brands/${maker.slug}`, label: maker.name }] : [])],
        }}
        lede={material.text[lang]}
        story={paragraphs(material.story[lang])}
        specs={SPEC_KEYS.flatMap((k) => (material.specs[k][lang] ? [{ label: pr.specLabels[k], value: material.specs[k][lang] }] : []))}
        onRequest={materialsPage.onRequest[lang]}
        maker={
          maker && {
            logo: logoOf(maker, media),
            name: maker.name,
            origin: maker.origin[lang],
            about: aboutLead(maker.about[lang], 2),
            label: pr.brandLabel,
            more: { href: `/${lang}/brands/${maker.slug}`, label: pr.brandMore.replace("{brand}", maker.name) },
            catalogues: catalogueLinks(maker, lang, t.brandList.download),
          }
        }
        lang={lang}
        listen={{
          labels: {
            listen: pr.listen,
            play: fill(pr.play),
            pause: pr.pause,
            seek: pr.seek,
            timeOf: pr.timeOf,
            speed: pr.speed,
            voice: pr.voice,
            noVoice: pr.noVoice,
            unavailable: pr.unavailable,
          },
        }}
        actions={{
          slug: material.slug,
          labels: {
            save: pr.save,
            saved: pr.saved,
            savedStatus: pr.savedStatus,
            removedStatus: pr.removedStatus,
            viewMoodboard: pr.viewMoodboard,
            count: pr.count,
            countOne: pr.countOne,
          },
          moodboardHref: `/${lang}/moodboard`,
          ask: { href: say(materialsPage.messages.product[lang]), label: pr.ask },
          more: [
            { href: say(materialsPage.messages.sample[lang]), label: pr.sample },
            { href: say(materialsPage.messages.visit[lang]), label: pr.visit },
          ],
        }}
      />
      {more.cards.length > 0 && (
        <MaterialsRelated
          title={more.sameGroup && group ? pr.related.replace("{family}", `*${group}*`) : pr.relatedMixed}
          products={more.cards}
          saveLabels={{ save: pr.saveCard, remove: pr.unsaveCard }}
          back={{ href: catalogue, label: pr.back }}
        />
      )}
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
