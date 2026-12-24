import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { ProductGallery, type Photo } from "./ProductGallery";
import { SaveToggle } from "@/components/moodboard/SaveToggle";
import { ProductCard, type ProductCardData } from "./ProductCard";
import { BrandsRowsMotion, BrandsTitleMotion } from "./Brands.motion";
import { fitTitle } from "./BrandsList";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { Logo } from "@/lib/catalogue";
import { photoUrl, type PhotoSrc } from "@/lib/cms/photo";

type Action = { href: string; label: string };

type Props = {
  logo?: Logo;
  name: string;
  category: string;
  about: string;
  /** The brand's photo, then its pieces on display: the gallery under the title. */
  photos: Photo[];
  galleryLabels: ComponentProps<typeof ProductGallery>["labels"];
  breadcrumb: { label: string; list: Action };
  /** Material, origin where known, pieces on display. */
  facts: { label: string; value: string }[];
  /** What its e-catalogue shows: swatches, or its ranges by name, and what else the catalogue holds. */
  materials: { label: string; swatches: { name: string; src: PhotoSrc }[]; collections?: string; more?: string };
  /** E-catalogues to download; empty when the brand has none here. */
  catalogues: (Action & { file: string })[];
  /** WhatsApp: a question about the brand, or a request for its e-catalogue when there is no PDF. */
  ask: Action;
  products?: { label: string; items: ProductCardData[]; save: { save: string; remove: string } };
  back: Action;
};

/** Phones: cards sit in a row to swipe through. */
const SWIPE = "max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]";
const SWIPE_CARD = "max-md:w-[72vw] max-md:shrink-0 max-md:snap-start max-md:scroll-ml-5";
const CARD_SIZES = "(max-width: 767px) 72vw, (max-width: 1023px) 45vw, 30vw";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="br-row mt-24 border-t border-neutral-400/30 pt-14 max-md:mt-16 max-md:pt-10">
      {/* a label, not a second display size: the brand name is the page's one large title and each card names its piece */}
      <h2 className="kicker text-terracotta">{title}</h2>
      {children}
    </section>
  );
}

/**
 * One brand, opened from Brands & Materials, laid out like a product page:
 * its name set very large, a gallery to swipe through (the brand's photo,
 * then each piece of it on display), then a reading column in small sans
 * text (logo, what it makes, facts, e-catalogue, a WhatsApp question), its
 * materials as its e-catalogue shows them, its pieces on display (each opens
 * its product page), and the way back to all brands. Blocks a brand has
 * nothing for are left out.
 */
export function BrandDetail({ logo, name, category, about, photos, galleryLabels, breadcrumb, facts, materials, catalogues, ask, products, back }: Props) {
  const label = (s: string, product: string) => s.replace("{product}", product);
  return (
    <>
      <BrandsTitleMotion className="bg-white pt-36 text-ink max-lg:pt-32 max-md:pt-24">
        <div className="wrapper flex flex-col items-center text-center">
          <nav aria-label={breadcrumb.label}>
            <ol className="small flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 uppercase text-neutral-600 max-md:text-[0.6875rem]">
              <li>
                <Link href={breadcrumb.list.href} className="transition-colors duration-500 hover:text-ink">
                  {breadcrumb.list.label}
                </Link>
              </li>
              <li className="flex items-baseline gap-x-2">
                <span aria-hidden>/</span>
                <span aria-current="page">{name}</span>
              </li>
            </ol>
          </nav>
          <div className="mt-12 w-full max-w-[80rem] [container-type:inline-size] max-md:mt-9">
            <h1 style={{ fontSize: fitTitle(name.length) }} className="br-in font-heading leading-[0.95] font-normal tracking-[-0.01em] whitespace-nowrap uppercase">
              {name}
            </h1>
          </div>
          <p className="br-in small mt-8 uppercase text-neutral-600 max-md:mt-6">{category}</p>
        </div>
        {photos.length > 0 && (
          <div className="wrapper mt-14 max-md:mt-9">
            <ProductGallery
              photos={photos}
              labels={galleryLabels}
              className="br-in aspect-[3/2] max-h-[80svh] w-full max-lg:aspect-[4/3] max-md:aspect-[4/5] max-md:max-h-[72svh]"
            />
          </div>
        )}
      </BrandsTitleMotion>

      <BrandsRowsMotion className="bg-white pt-16 pb-36 text-ink max-md:pt-10 max-md:pb-24">
        <div className="wrapper">
          <div className="mx-auto max-w-[72rem]">
            <div className="br-row mx-auto max-w-[40rem]">
              <BrandLogo logo={logo} name={name} decorative className="[--logo:2.5rem]" />
              <p className="mt-8 text-[1.0625rem] leading-[1.7] text-ink/85">{about}</p>
              <dl className="mt-10 border-t border-neutral-400/30 max-md:mt-8">
                {facts.map((f) => (
                  <div key={f.label} className="flex items-baseline justify-between gap-8 border-b border-neutral-400/30 py-3.5">
                    <dt className="small shrink-0 uppercase text-neutral-600">{f.label}</dt>
                    <dd className="paragraph text-right text-ink/85">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-4">
                {catalogues.map((c) => (
                  <a key={c.href} href={c.href} download={c.file} className="link text-ink">
                    {c.label}
                    <span className="small ml-2 text-neutral-600">PDF</span>
                  </a>
                ))}
                <a href={ask.href} target="_blank" rel="noopener noreferrer" className={`link ${catalogues.length ? "text-ink/80" : "text-ink"}`}>
                  {ask.label}
                </a>
              </div>
            </div>


            {(materials.swatches.length > 0 || materials.collections) && (
              <Block title={materials.label}>
                {materials.swatches.length > 0 ? (
                  <>
                    <ul className="mt-8 grid grid-cols-8 gap-x-5 gap-y-8 max-lg:grid-cols-4 max-md:grid-cols-3 max-md:gap-x-4 max-md:gap-y-6">
                      {materials.swatches.map((sw) => (
                        <li key={photoUrl(sw.src)}>
                          <Img sizes="(max-width: 767px) 28vw, (max-width: 1023px) 20vw, 120px" src={sw.src} alt="" className="aspect-square w-full bg-neutral-100 object-cover ring-1 ring-ink/10" />
                          <p className="small mt-3 leading-[1.35] text-ink/80">{sw.name}</p>
                        </li>
                      ))}
                    </ul>
                    {materials.more && <p className="small mt-8 text-neutral-600">{materials.more}</p>}
                  </>
                ) : (
                  <p className="paragraph mt-5 max-w-[40rem] text-ink/80">{materials.collections}</p>
                )}
              </Block>
            )}

            {products && (
              <Block title={products.label}>
                <ul className={`mt-10 grid grid-cols-3 gap-x-8 gap-y-16 max-lg:grid-cols-2 max-md:mt-8 ${SWIPE}`}>
                  {products.items.map((p) => (
                    <ProductCard
                      key={p.href}
                      {...p}
                      sizes={CARD_SIZES}
                      className={SWIPE_CARD}
                      action={<SaveToggle slug={p.slug} labels={{ save: label(products.save.save, p.name), remove: label(products.save.remove, p.name) }} />}
                    />
                  ))}
                </ul>
              </Block>
            )}

            <div className="mt-24 border-t border-neutral-400/30 pt-12 text-center max-md:mt-16 max-md:pt-10">
              <Link href={back.href} className="link text-ink">
                {back.label}
              </Link>
            </div>
          </div>
        </div>
      </BrandsRowsMotion>
    </>
  );
}
