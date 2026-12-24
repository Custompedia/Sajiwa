import type { ComponentProps } from "react";
import Link from "next/link";
import type { Logo } from "@/lib/catalogue";
import { MaterialsListen } from "./MaterialsListen";
import { ProductActions } from "./ProductActions";
import { ProductGallery, type Photo } from "./ProductGallery";
import { ProductCoverMotion, ProductStoryMotion } from "./MaterialsProduct.motion";

type Action = { href: string; label: string };

type Props = {
  /** Main photo first, then the extra shots. */
  photos: Photo[];
  galleryLabels: ComponentProps<typeof ProductGallery>["labels"];
  name: string;
  /** Brands & Materials › material › brand, small above the title; the material is not a link. */
  breadcrumb: { label: string; items: { href?: string; label: string }[] };
  /** The short description, opening the article. */
  lede: string;
  /** The full text, one string per paragraph; the lede stands alone without it. */
  story?: string[];
  /** Specifications that exist; the list is left out when empty. */
  specs: { label: string; value: string }[];
  /** Shown while the piece has no specifications. */
  onRequest: string;
  /** The brand behind the piece, when known: logo, its facts, its own page, its e-catalogues. */
  maker?: {
    logo?: Logo;
    name: string;
    origin?: string;
    about: string;
    label: string;
    more: Action;
    catalogues: (Action & { file: string })[];
  };
  listen: Omit<ComponentProps<typeof MaterialsListen>, "parts" | "lang">;
  lang: "en" | "id";
  actions: ComponentProps<typeof ProductActions>;
};

/** The last word in the italic, as the brand guide sets its headings ("Water *heaters*"). */
function Name({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  return cut < 0 ? <em>{text}</em> : (
    <>
      {text.slice(0, cut)} <em>{text.slice(cut + 1)}</em>
    </>
  );
}

/**
 * One piece, as it opens from the catalogue or from its NFC tag or QR code
 * (deck slides 11, 25–26), set as an article on one white surface: a quiet
 * breadcrumb and the centred title, the photos full width (swipe or
 * thumbnails, tap to view large), then the text in one centred reading
 * column: the short description, the full story, the specifications that
 * exist as a small list, the brand behind it (logo, facts, e-catalogue) when
 * known, and the actions. The narration control floats at the
 * bottom centre and reads this article (title, description, story), whose
 * blocks carry `data-read` in reading order.
 */
export function MaterialsProduct({ photos, galleryLabels, name, breadcrumb, lede, story, specs, onRequest, maker, listen, lang, actions }: Props) {
  const body = story?.length ? story : [];
  return (
    <>
      <ProductCoverMotion id="Cover" className="bg-white pt-36 text-ink max-lg:pt-32 max-md:pt-24">
        <div className="wrapper flex flex-col items-center text-center">
          <nav aria-label={breadcrumb.label}>
            <ol className="small flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 uppercase text-neutral-600 max-md:text-[0.6875rem]">
              {breadcrumb.items.map((b, i) => (
                <li key={b.label} className="flex items-baseline gap-x-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {b.href ? (
                    <Link href={b.href} className="transition-colors duration-500 hover:text-ink">
                      {b.label}
                    </Link>
                  ) : (
                    b.label
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1
            data-read="0"
            className="pv-title mt-7 max-w-[16ch] font-heading text-[length:clamp(3rem,6vw,6.25rem)] leading-[1] font-light tracking-[-0.02em] text-balance max-md:mt-5 max-md:text-[length:min(2.875rem,11.5vw)]"
          >
            <Name text={name} />
          </h1>
        </div>
        <div className="wrapper mt-14 max-md:mt-9">
          <ProductGallery
            photos={photos}
            labels={galleryLabels}
            className="pv-frame aspect-[3/2] max-h-[80svh] w-full max-lg:aspect-[4/3] max-md:aspect-[4/5] max-md:max-h-[72svh]"
          />
        </div>
      </ProductCoverMotion>

      <ProductStoryMotion id="About" className="bg-white pt-16 pb-32 text-ink max-md:pt-10 max-md:pb-24">
        <div className="mx-auto w-full max-w-[40rem] px-5">
          <p
            data-read="1"
            className="ps-lede text-[1.1875rem] leading-[1.7] text-ink transition-colors duration-500 max-md:text-[1.0625rem]"
          >
            {lede}
          </p>
          {body.length > 0 && (
            <div className="mt-9 space-y-6 max-md:mt-7">
              {body.map((p, i) => (
                <p
                  key={p}
                  data-read={i + 2}
                  className="ps-body text-[1.125rem] leading-[1.75] text-ink/80 transition-colors duration-500 data-reading:text-ink max-md:text-[1.0625rem] max-md:leading-[1.7]"
                >
                  {p}
                </p>
              ))}
            </div>
          )}

          {specs.length ? (
            <dl className="mt-14 border-t border-neutral-400/30 max-md:mt-10">
              {specs.map((r) => (
                <div key={r.label} className="ps-row flex items-baseline justify-between gap-8 border-b border-neutral-400/30 py-3.5 last:border-b-0">
                  <dt className="small shrink-0 uppercase text-neutral-600">{r.label}</dt>
                  <dd className="paragraph text-right text-ink/85">{r.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="ps-body small mt-12 text-ink/65 max-md:mt-9">{onRequest}</p>
          )}

          {maker && (
            <section aria-label={maker.label} className="ps-row mt-14 border-t border-neutral-400/30 pt-10 max-md:mt-10 max-md:pt-8">
              <p className="small uppercase text-neutral-600">{maker.label}</p>
              <p className="mt-4 font-heading text-[1.75rem] leading-[1.15] font-light">{maker.name}</p>
              {maker.origin && <p className="small mt-4 text-neutral-600">{maker.origin}</p>}
              <p className="paragraph mt-3 text-ink/80">{maker.about}</p>
              <div className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-3">
                <Link href={maker.more.href} className="link text-ink">
                  {maker.more.label}
                </Link>
                {maker.catalogues.map((c) => (
                  <a key={c.href} href={c.href} download={c.file} className="link text-ink/80">
                    <span className="sr-only">{maker.name}: </span>
                    {c.label}
                    <span className="small ml-2 text-neutral-600">PDF</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <div data-book-avoid className="ps-actions mt-14 border-t border-neutral-400/30 pt-12 max-md:mt-10 max-md:pt-9">
            <ProductActions {...actions} />
          </div>
        </div>
      </ProductStoryMotion>

      <MaterialsListen key={name} {...listen} lang={lang} parts={[name, lede, ...body]} />
    </>
  );
}
