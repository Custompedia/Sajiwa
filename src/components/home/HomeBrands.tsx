import type { Locale } from "@/i18n/config";
import { aboutLead } from "@/lib/brands";
import { brandPhoto } from "@/lib/catalogue";
import { getCms } from "@/lib/cms";
import { visitTime } from "@/lib/cms/view";
import { HomeTransition } from "./HomeTransitions";
import { OptionsSection } from "./OptionsSection";

/** The home page's brands, from the CMS on every visit. Goes in a <Suspense>. */
export async function HomeBrands({ lang }: { lang: Locale }) {
  await visitTime();
  const { brands, materialsPage, media } = await getCms();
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

/** Its place until it arrives: the section's black ground, about as tall. */
export const HomeBrandsFallback = () => <section aria-hidden className="min-h-screen bg-charcoal max-lg:min-h-[72rem]" />;
