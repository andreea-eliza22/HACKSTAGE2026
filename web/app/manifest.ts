// Îl face instalabil pe telefon: iconiță pe ecranul principal și ecran complet, fără bara browserului.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CROWDR – Festival Wrapped",
    short_name: "CROWDR",
    description: "Festivalul tău, într-un singur video.",
    lang: "ro",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0A12",
    theme_color: "#0B0A12",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // Android o decupează în cerc sau pătrat rotunjit; litera e în zona care nu se taie.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
