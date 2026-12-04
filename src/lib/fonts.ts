import localFont from "next/font/local";

/*
 * Lookalikes for the licensed brand fonts (Bentinck / Avenir Medium): Newsreader
 * and Nunito Sans, both under the SIL Open Font License. The files in
 * src/assets/fonts are the latin subsets Google Fonts served on 2026-12-04,
 * kept in the repo so every build renders the same text: fetched at build
 * time, a newer file with slightly different metrics changed where lines
 * break. When SAJIWA sends the licensed files, replace these and keep the two
 * CSS variable names.
 */

/** Newsreader, variable in weight (200 to 800) and optical size. */
export const heading = localFont({
  src: [
    { path: "../assets/fonts/newsreader-latin.woff2", weight: "200 800", style: "normal" },
    { path: "../assets/fonts/newsreader-italic-latin.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-heading-face",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

/** Nunito Sans; the site uses 400, 500 and 600. */
export const body = localFont({
  src: [{ path: "../assets/fonts/nunito-sans-latin.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-body-face",
  display: "swap",
  adjustFontFallback: "Arial",
});
