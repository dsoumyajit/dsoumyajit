// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  css: [
    // Self-hosted fonts (W1.2, option A). Bundled into the build: no requests to font
    // services. Each file declares latin + latin-ext with unicode-range and
    // font-display: swap, so browsers download only the subsets a page uses.
    '@fontsource/instrument-serif/latin-400.css',
    '@fontsource-variable/instrument-sans/wght.css',
    '@fontsource/ibm-plex-mono/latin-400.css',
    '@fontsource/ibm-plex-mono/latin-500.css',
    // Theme tokens + Tailwind (W1.1).
    '~/assets/css/main.css',
  ],
  vite: { plugins: [tailwindcss()] },
  // content/*.yaml is bundled into the server build for server/api/content.get.ts (W3.1a).
  nitro: { serverAssets: [{ baseName: 'content', dir: '../content' }] },
  // One-page site: inline the page data in index.html instead of a separate
  // _payload.json request on every first load.
  experimental: { payloadExtraction: false },
  // Strict TypeScript (Nuxt's default, stated explicitly so it can't silently change).
  typescript: {
    strict: true,
    // Unit tests, content schemas and scripts run in Node, so type-check them with the Node
    // config (by default Nuxt only covers app/ and server/). Paths are relative to .nuxt/.
    nodeTsConfig: {
      include: [
        '../tests/**/*.ts',
        '../schema/**/*.ts',
        '../scripts/**/*.ts',
        '../playwright.config.ts',
      ],
      // Node's built-in modules (node:fs, …) for tests and scripts (@types/node).
      compilerOptions: { types: ['node'] },
    },
  },
})
