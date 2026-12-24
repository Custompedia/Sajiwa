import type { Locale } from "@/i18n/config";
import { aboutLead } from "@/lib/brands";
import { brandPhoto } from "@/lib/catalogue";
import type { Snapshot } from "@/lib/cms";
import { HomeTransition } from "./HomeTransitions";
import { OptionsSection } from "./OptionsSection";

/** The home page's brands. */
export function HomeBrands({ lang, cms }: { lang: Locale; cms: Snapshot }) {
  const { brands, materialsPage, media } = cms;
  const { home } = materialsPage;
  if (!brands.length) return null;
  return (
    <>
      <OptionsSection
        id="MaterialOptions"
        tone="dark"
        items={brands.map((b) => ({ name: b.name, text: aboutLead(b.about[lang]), image: brandPhoto(b, media).src, href: `/${lang}/brands/${b.slug}` }))}
        title={home.title[lang]}
        stat={{ value: String(brands.length), label: home.stat[lang] }}
        cta={{ href: `/${lang}/materials`, label: home.cta[lang] }}
        itemCta={home.itemCta[lang]}
      />
      <HomeTransition id="MaterialOptions" />
    </>
  );
}
