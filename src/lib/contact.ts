/**
 * Contact details. SAJIWA has not confirmed the final WhatsApp number yet
 * (the brand guide still shows "Lorem ipsum"), so it is read from
 * NEXT_PUBLIC_WHATSAPP_NUMBER, in international format without "+" (e.g. 62812xxxxxxx).
 */
// Default from the SAJIWA × Custompedia content brief (Dec 2026); override with NEXT_PUBLIC_WHATSAPP_NUMBER.
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6282260393160";
export const INSTAGRAM_URL = "https://www.instagram.com/bysajiwa/";
export const INSTAGRAM_HANDLE = "@bysajiwa";

export function whatsappHref(message: string) {
  const text = encodeURIComponent(message);
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : `https://wa.me/?text=${text}`;
}
