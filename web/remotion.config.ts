// Doar pentru Remotion Studio și randare; Next.js nu citește fișierul ăsta.
import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setEntryPoint("./src/remotion/index.ts");
// Studio nu citește "paths" din tsconfig.json, așa că repetăm aici aliasul @/.
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: { ...config.resolve?.alias, "@": path.join(process.cwd(), "src") },
  },
}));
