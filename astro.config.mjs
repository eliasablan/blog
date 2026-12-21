// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { codeFrame, inkTheme } from "./src/lib/codeFrame.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://eablan.dev",
  output: "static",
  session: { driver: { entrypoint: "unstorage/drivers/null" } },
  adapter: cloudflare({
    imageService: "compile",
    // The dev image endpoint uses the Cloudflare Images binding.
    prerenderEnvironment:
      process.env.NODE_ENV === "development" ? "workerd" : "node",
  }),
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  markdown: {
    shikiConfig: { theme: inkTheme, transformers: [codeFrame] },
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: "es",
        locales: { es: "es-ES", en: "en-US" },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
