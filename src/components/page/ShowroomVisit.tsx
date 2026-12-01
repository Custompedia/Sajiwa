import { PillButton } from "@/components/ui/PillButton";
import { PHONE_E164 } from "@/lib/contact";
import { ShowroomVisitMap } from "./ShowroomVisitMap";
import { ShowroomVisitMotion } from "./ShowroomVisit.motion";

type Item = { label: string; value: string; note: string };

type Props = {
  id: string;
  t: { kicker: string; address: Item; opening: Item; whatsapp: Omit<Item, "value"> };
  siteLabel: string;
  book: { href: string; label: string };
  directions: { href: string; label: string };
};

/** +6282260393160 → +62 822-6039-3160 */
const displayPhone = (e164: string) => e164.replace(/^\+62(\d{3})(\d{4})(\d+)$/, "+62 $1-$2-$3");

/**
 * How to visit, after the reference's "U okolini" list: the address, the
 * opening (by appointment) and WhatsApp as a serif list on the left, the flat
 * street map around the showroom on the right, the two actions underneath.
 */
export function ShowroomVisit({ id, t, siteLabel, book, directions }: Props) {
  const items: Item[] = [t.address, t.opening, { ...t.whatsapp, value: displayPhone(PHONE_E164) }];
  return (
    <ShowroomVisitMotion id={id} className="relative overflow-x-clip bg-cream py-40 text-ink max-lg:py-24">
      <div className="wrapper grid grid-cols-[42%_50%] items-center justify-between gap-y-14 max-lg:grid-cols-1">
        <div>
          <p className="sv-fade kicker text-terracotta">{t.kicker}</p>
          <dl className="mt-12 space-y-10 max-md:mt-8 max-md:space-y-8">
            {items.map((item) => (
              <div key={item.label} className="sv-fade">
                <dt className="small uppercase text-taupe-dark">{item.label}</dt>
                <dd className="mt-3 font-heading text-[2.5rem] leading-[1.1] text-charcoal max-md:text-[2rem]">{item.value}</dd>
                <dd className="paragraph mt-2 text-ink/65">{item.note}</dd>
              </div>
            ))}
          </dl>
          <div className="sv-fade mt-14 flex flex-wrap gap-4 border-t border-taupe/30 pt-10 max-md:mt-10 max-md:pt-8">
            <PillButton href={book.href} external>
              {book.label}
            </PillButton>
            <PillButton href={directions.href} external>
              {directions.label}
            </PillButton>
          </div>
        </div>
        <div className="sv-map lg:-mr-12 xl:-mr-20">
          <ShowroomVisitMap siteLabel={siteLabel} />
        </div>
      </div>
    </ShowroomVisitMotion>
  );
}
