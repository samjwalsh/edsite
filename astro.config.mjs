// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { site } from "./src/site.config.ts";

export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  build: { format: "directory" },
  integrations: [mdx(), sitemap({ filter: (page) => !page.endsWith("/privacy") })],
  vite: { plugins: [tailwindcss()] },
  // Stock photos are downloaded at build time, resized and served from our own domain.
  image: { domains: ["images.unsplash.com"] },
  // So are the fonts (no Google CDN).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Source Serif 4",
      cssVariable: "--font-serif4",
      weights: ["400 700"],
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
