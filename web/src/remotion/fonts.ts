// Proprietar: P3. Fonturile Wrapped-ului, din public/fonts: aceleași în browser, în Studio și la
// randare. Site-ul le ia separat, prin next/font (app/layout.tsx).
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const display = "Wrapped Display"; // Shrikhand, cu „ț” legat la litera lui
export const body = "Wrapped Body"; // Bricolage Grotesque, doar 800

const LATIN = "U+0000-00FF, U+2000-206F, U+20AC, U+2122, U+2212";
const LATIN_EXT = "U+0100-02FF, U+1E00-1E9F"; // aici sunt ă, ș, ț

const FONTS = [
  [display, "shrikhand", "400"],
  [body, "bricolage-800", "800"],
];

// Next.js rulează fișierul și pe server, unde nu există fonturi de încărcat.
for (const [family, file, weight] of typeof window === "undefined" ? [] : FONTS) {
  loadFont({ family, weight, url: staticFile(`fonts/${file}-latin.woff2`), unicodeRange: LATIN });
  loadFont({
    family,
    weight,
    url: staticFile(`fonts/${file}-latin-ext.woff2`),
    unicodeRange: LATIN_EXT,
  });
}
