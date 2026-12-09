// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { fileURLToPath } from "node:url";
import { site } from "./src/site.config.ts";

export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  // Fetch a page's HTML when its link scrolls into view, so most clicks open instantly.
  prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
  // The stylesheet goes inside each page: it is small, and a separate file would delay the first paint.
  build: { format: "directory", inlineStylesheets: "always" },
  integrations: [mdx(), sitemap({ filter: (page) => !page.endsWith("/privacy") })],
  vite: {
    plugins: [tailwindcss()],
    // Review mode is only built by `pnpm review`. Otherwise its component is swapped for an empty one.
    resolve: {
      alias: process.env.REVIEW
        ? []
        : [
            {
              find: /^.*\/Review\.astro$/,
              replacement: fileURLToPath(new URL("./src/components/NoReview.astro", import.meta.url)),
            },
          ],
    },
  },
  // So are the fonts (no Google CDN).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Lora",
      cssVariable: "--font-serif4",
      weights: ["400 600"],
      styles: ["normal"],
      fallbacks: ["serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Public Sans",
      cssVariable: "--font-public",
      weights: ["400 800"],
      styles: ["normal"],
      fallbacks: ["sans-serif"],
    },
  ],
});
