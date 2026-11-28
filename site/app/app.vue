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

const year = new Date().getFullYear()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-ink">
    <NuxtRouteAnnouncer />

    <!-- First focusable element: keyboard users can jump past the header. -->
    <a
      href="#main"
      class="sr-only rounded-md bg-accent font-medium text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2"
    >
      Skip to content
    </a>

    <header class="border-b border-muted/30">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="/" class="font-display text-2xl">Soumyajit Das</a>
        <!-- Theme switch goes here (W1.5b). -->
      </div>
    </header>

    <!-- tabindex=-1 lets the skip link move focus here, not just scroll. -->
    <main id="main" tabindex="-1" class="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <div class="max-w-xl rounded-lg border-l-4 border-accent bg-surface p-6">
        <p class="font-mono text-xs tracking-widest text-muted uppercase">Bangalore, Karnataka</p>
        <h1 class="mt-2 font-display text-5xl">Soumyajit Das</h1>
        <p class="mt-2 font-medium">Product Engineer | C#/.NET, Vue.js, Ad-Tech Platforms</p>
      </div>
    </main>

    <footer class="border-t border-muted/30">
      <p class="mx-auto max-w-5xl px-6 py-6 font-mono text-xs text-muted">
        © {{ year }} Soumyajit Das
      </p>
    </footer>
  </div>
</template>
