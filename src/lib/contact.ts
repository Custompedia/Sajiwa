import { phoneDigits, type SiteSettings } from "@shared/content";

/**
 * The contact details that ship with the site. The live ones are set in the CMS (Kontak & Footer); these start it off
 * and stand in while it cannot be read.
 */
export const CONTACT: SiteSettings["contact"] = {
  whatsapp: "+62 811-2526-3333",
  instagram: "bysajiwa",
  maps: "https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang",
  street: "Jalan Puri Arga Golf, BSB City",
  city: "Semarang",
  region: "Jawa Tengah",
};

/** A WhatsApp chat with the message filled in; `number` as people write it ("0811-2526-3333"). */
export const whatsappHref = (message: string, number: string) => `https://wa.me/${phoneDigits(number)}?text=${encodeURIComponent(message)}`;

/** The CMS's contact details as links. */
export function contactOf({ contact }: SiteSettings) {
  return {
    phone: contact.whatsapp,
    /** E.164 form, for structured data */
    phoneE164: `+${phoneDigits(contact.whatsapp)}`,
    instagram: `https://www.instagram.com/${contact.instagram}/`,
    handle: `@${contact.instagram}`,
    maps: contact.maps,
    whatsapp: (message: string) => whatsappHref(message, contact.whatsapp),
  };
}
