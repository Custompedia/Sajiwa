import { PillButton } from "@/components/ui/PillButton";
import { Kicker, Mixed } from "./About.parts";
import { PHONE_E164 } from "@/lib/contact";
import { LocationMap } from "@/components/home/location/LocationMap";
import { ShowroomVisitMotion } from "./ShowroomVisit.motion";

type Item = { label: string; value: string; note: string };

type Props = {
  id: string;
  t: { kicker: string; title: string; address: Item; opening: Item; whatsapp: Omit<Item, "value"> };
  /** Label of the showroom pin on the map. */
  siteLabel: string;
  book: { href: string; label: string };
  directions: { href: string; label: string };
};

/** +6282260393160 → +62 822-6039-3160 */
const displayPhone = (e164: string) => e164.replace(/^\+62(\d{3})(\d{4})(\d+)$/, "+62 $1-$2-$3");

/**
 * How to visit, after the reference's "U okolini" list: the heading, then the
 * address, the opening (by appointment) and WhatsApp as a serif list on the
 * left and the home page's map of the streets around the showroom on the right
 * (3D on desktop, flat with tappable pins below 1121px), the two actions underneath.
 */
export function ShowroomVisit({ id, t, siteLabel, book, directions }: Props) {
  const items: Item[] = [t.address, t.opening, { ...t.whatsapp, value: displayPhone(PHONE_E164) }];
  return (
    <ShowroomVisitMotion className="contents">
      <LocationMap id={id} siteLabel={siteLabel}>
        <Kicker className="text-terracotta">{t.kicker}</Kicker>
        <h2 className="sv-title heading-1 mt-8 text-[length:min(6.25rem,5.6vw)] max-lg:text-[length:min(4.25rem,11vw)] max-md:text-[length:min(3.25rem,12vw)]">
          <Mixed text={t.title} />
        </h2>
        <dl className="mt-14 space-y-10 max-md:mt-10 max-md:space-y-8">
          {items.map((item) => (
            <div key={item.label} className="sv-fade">
              <dt className="small uppercase text-taupe-dark">{item.label}</dt>
              <dd className="sv-value mt-3 font-heading text-[2.5rem] leading-[1.1] text-charcoal max-md:text-[2rem]">{item.value}</dd>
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
      </LocationMap>
    </ShowroomVisitMotion>
  );
}
