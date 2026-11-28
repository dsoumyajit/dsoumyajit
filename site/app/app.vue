<script setup lang="ts">
// Placeholder page for W0.1. The text is copied exactly from docs/resume.md;
// from W2 onward it comes from site/content/*.yaml.
useHead({
  htmlAttrs: { lang: 'en' },
  title: 'Soumyajit Das',
})
</script>

<template>
  <main class="min-h-screen bg-bg p-8 text-ink">
    <NuxtRouteAnnouncer />
    <div class="max-w-xl rounded-lg border-l-4 border-accent bg-surface p-6">
      <h1 class="text-3xl font-semibold">Soumyajit Das</h1>
      <p class="mt-2 text-muted">Product Engineer | C#/.NET, Vue.js, Ad-Tech Platforms</p>
    </div>
  </main>
</template>
