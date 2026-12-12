import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CROWDR — Festival Wrapped",
    short_name: "CROWDR",
    description: "Festivalul tău, într-un singur video.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0A12",
    theme_color: "#0B0A12",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
