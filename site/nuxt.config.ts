// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  // Strict TypeScript (Nuxt's default, stated explicitly so it can't silently change).
  typescript: { strict: true },
})
