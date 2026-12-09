import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: process.env.URL || "https://epcconfort.netlify.app",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/merci") && !page.includes("/404"),
    }),
  ],
});
