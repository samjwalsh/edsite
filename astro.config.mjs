// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { fileURLToPath } from "node:url";
import { site } from "./src/site.config.ts";

// Links in the Markdown content that leave the site open in a new tab. Links written in .astro files set this themselves.
const newTabLinks = {
  name: "new-tab-links",
  element: {
    filter: ["a"],
    /**
     * @param {{ properties?: Record<string, unknown> }} node
     * @param {{ setProperty: (node: any, key: string, value: string) => void }} ctx
     */
    visit(node, ctx) {
      if (!/^https?:/.test(String(node.properties?.href))) return;
      ctx.setProperty(node, "target", "_blank");
      ctx.setProperty(node, "rel", "noopener");
    },
  },
};

// The characters in the files in src/assets/fonts. Anything else is shown in the fallback font.
const characters = (
  "U+0020-007E U+00A0-00FF U+0131 U+0152-0153 U+02C6 U+02DA U+02DC U+2013-2014 U+2018-201A U+201C-201E " +
  "U+2022 U+2026 U+2032-2033 U+2039-203A U+20AC U+2122 U+2190-2193 U+2212"
).split(" ");

/**
 * @param {string} name
 * @param {string} cssVariable
 * @param {string} file
 * @param {string} weight
 * @param {string} fallback
 */
function font(name, cssVariable, file, weight, fallback) {
  const variant = { src: /** @type {[string]} */ ([`./src/assets/fonts/${file}.woff2`]), weight, style: "normal" };
  return {
    provider: fontProviders.local(),
    name,
    cssVariable,
    options: {
      variants: /** @type {[any]} */ ([{ ...variant, unicodeRange: /** @type {[string]} */ (characters) }]),
    },
    fallbacks: [fallback],
  };
}

export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  // Fetch a page's HTML when its link scrolls into view, so most clicks open instantly.
  prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
  // The stylesheet goes inside each page: it is small, and a separate file would delay the first paint.
  build: { format: "directory", inlineStylesheets: "always" },
  markdown: { processor: satteri({ hastPlugins: [newTabLinks] }) },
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
  // So are the fonts (no Google CDN). They are cut-down copies: see scripts/subset-fonts.sh.
  fonts: [
    font("Lora", "--font-serif4", "lora", "400 600", "serif"),
    font("Public Sans", "--font-public", "public-sans", "400 700", "sans-serif"),
  ],
});
