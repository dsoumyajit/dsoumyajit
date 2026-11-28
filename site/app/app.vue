<script setup lang="ts">
import { daypartScript } from '~/utils/daypart'

// Placeholder page for W0.1. The text is copied exactly from docs/resume.md;
// from W2 onward it comes from site/content/*.yaml.
useHead({
  htmlAttrs: { lang: 'en' },
  title: 'Soumyajit Das',
  // Day-part theme, set before first paint (W1.4).
  script: [{ innerHTML: daypartScript, tagPriority: 'critical' }],
})
</script>

<template>
  <main class="min-h-screen bg-bg p-8 text-ink">
    <NuxtRouteAnnouncer />
    <div class="max-w-xl rounded-lg border-l-4 border-accent bg-surface p-6">
      <p class="font-mono text-xs tracking-widest text-muted uppercase">Bangalore, Karnataka</p>
      <h1 class="mt-2 font-display text-5xl">Soumyajit Das</h1>
      <p class="mt-2 font-medium">Product Engineer | C#/.NET, Vue.js, Ad-Tech Platforms</p>
    </div>
  </main>
</template>
