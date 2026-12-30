import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

// Unset or not all digits means off, and then nothing about the pixel reaches the build.
const id = loadEnv(process.env.NODE_ENV ?? "", process.cwd(), "PUBLIC_META_").PUBLIC_META_PIXEL_ID ?? "";
const pixelId = /^[0-9]+$/.test(id) ? id : "";
const pixelFrame = {
  name: "pixel-frame",
  hooks: {
    "astro:config:setup": ({ injectRoute }) =>
      injectRoute({ pattern: "/measure", entrypoint: "./src/pixel/frame.astro", prerender: true }),
  },
};

// Standalone Node server (deploy contract in gate.json). It reads HOST / PORT from the
// environment, which is how Gate starts it through npm start.
export default defineConfig({
  // Keep existing inline spacing when moving from Astro 5 to the new compiler.
  compressHTML: true,
  devToolbar: { enabled: false },
  output: "server",
  adapter: node({ mode: "standalone" }),
  redirects: {
    "/blog/swedens-school-support-reform-2028":
      "/blog/sweden-proposes-rewriting-school-support-law",
    "/sv/blog/swedens-school-support-reform-2028":
      "/sv/blog/sweden-proposes-rewriting-school-support-law",
  },
  site: "https://nuroai.dev",
  // Bilingual: English at the root (/), Swedish under /sv/. Only / redirects, in the
  // browser before paint (layouts/Layout.astro); the footer switch remembers a choice.
  i18n: {
    locales: ["en", "sv"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },
  // React islands power the interactive Nuro character, signup flow, logo and contact drawer.
  // Editorial pages stay prerendered Astro; the existing Node/API deployment stays unchanged.
  integrations: [react(), ...(pixelId ? [pixelFrame] : [])],
  vite: {
    define: { __META_PIXEL_ID__: JSON.stringify(pixelId) },
    plugins: [tailwindcss()],
  },
});
