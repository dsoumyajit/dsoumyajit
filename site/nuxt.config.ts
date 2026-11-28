// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  // Strict TypeScript (Nuxt's default, stated explicitly so it can't silently change).
  typescript: {
    strict: true,
    // Unit tests run in Node, so type-check them with the Node config
    // (by default Nuxt only covers app/ and server/). Path is relative to .nuxt/.
    nodeTsConfig: { include: ['../tests/**/*.ts'] },
  },
})
