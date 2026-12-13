import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [
    {
      name: "geojson", // la fel ca regula din next.config.ts
      enforce: "pre",
      load: (id) => (id.endsWith(".geojson") ? `export default ${readFileSync(id, "utf8")}` : undefined),
    },
  ],
});
