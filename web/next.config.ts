import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pozele din arhivă sunt micșorate de site; vezi src/remotion/components/Photo.tsx.
  images: {
    remotePatterns: [
      new URL("https://iqluzofpzpnswyescdwh.supabase.co/storage/v1/object/public/archive/**"),
      new URL("https://crowdr.vercel.app/arhiva/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      "*.geojson": { type: "json" },
    },
  },
};

export default nextConfig;
