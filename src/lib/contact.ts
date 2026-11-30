/**
 * Contact details. The WhatsApp number defaults to the one in the SAJIWA ×
 * Custompedia content brief (Dec 2026); override it with
 * NEXT_PUBLIC_WHATSAPP_NUMBER, international format without "+" (e.g. 62812xxxxxxx).
 * The variable is inlined at build time, so set it where the build runs.
 */
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282260393160";
/** E.164 form, for tel: links and structured data. */
export const PHONE_E164 = `+${WHATSAPP_NUMBER}`;
export const INSTAGRAM_URL = "https://www.instagram.com/bysajiwa/";
export const INSTAGRAM_HANDLE = "@bysajiwa";

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
