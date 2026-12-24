/**
 * Contact details. The WhatsApp number defaults to SAJIWA's contact number
 * (0811-2526-3333, from the client, Dec 2026); override it with
 * NEXT_PUBLIC_WHATSAPP_NUMBER, international format without "+" (e.g. 62812xxxxxxx).
 * The variable is inlined at build time, so set it where the build runs.
 */
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281125263333";
/** E.164 form, for tel: links and structured data. */
export const PHONE_E164 = `+${WHATSAPP_NUMBER}`;
/** Shown in the footer; keep in step with the default number above. */
export const PHONE_DISPLAY = "+62 811-2526-3333";
/** Google Maps search for the showroom pin ("Sajiwa Gallery"). */
export const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang";
export const INSTAGRAM_URL = "https://www.instagram.com/bysajiwa/";
export const INSTAGRAM_HANDLE = "@bysajiwa";

/** A WhatsApp chat with the message filled in. `number`: another number than the site's, as people write it ("0811-2526-3333"). */
export function whatsappHref(message: string, number = "") {
  const digits = number.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${digits || WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
