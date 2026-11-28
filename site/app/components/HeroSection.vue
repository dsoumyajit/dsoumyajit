<script setup lang="ts">
import type { Profile } from '../../schema/content'

// Hero (docs/04 §2), static. Every word comes from profile.yaml. The persona greeting
// (W5) and the generative canvas background (W6.2) are added in later chunks.
const { profile } = defineProps<{ profile: Profile }>()

// One-line value statement = the summary's first sentence; the rest follows below it,
// so the whole summary is shown and nothing is reworded.
const [lead = '', ...rest] = profile.summary.split(/(?<=\.)\s+/)
const more = rest.join(' ')
</script>

<template>
  <section
    id="summary"
    aria-labelledby="hero-title"
    class="grid items-center gap-10 py-8 md:grid-cols-[1fr_auto] md:py-16"
  >
    <div class="max-w-2xl">
      <p class="font-mono text-xs tracking-widest text-muted uppercase">
        {{ profile.location }}
      </p>
      <h1 id="hero-title" class="mt-3 font-display text-5xl leading-none md:text-7xl">
        {{ profile.name }}
      </h1>
      <p class="mt-4 text-lg font-medium md:text-xl">{{ profile.headline }}</p>
      <p class="mt-6 text-lg leading-relaxed">{{ lead }}</p>
      <p v-if="more" class="mt-3 leading-relaxed text-muted">{{ more }}</p>

      <div class="mt-8 flex flex-wrap gap-3">
        <a
          :href="`mailto:${profile.email}`"
          class="rounded-md bg-accent px-5 py-2.5 font-medium text-bg hover:opacity-90"
        >
          Contact me
        </a>
        <!-- Shown once a phone-free resume PDF is published (D9). -->
        <a
          v-if="profile.resumeUrl"
          :href="profile.resumeUrl"
          class="rounded-md border border-accent px-5 py-2.5 font-medium text-accent"
        >
          Resume
        </a>
      </div>
    </div>

    <!-- Photo slot (docs/04): only rendered when profile.imageUrl exists. Fixed
         width/height reserve the space before the image loads, so no layout shift. -->
    <img
      v-if="profile.imageUrl"
      :src="profile.imageUrl"
      :alt="`Photo of ${profile.name}`"
      width="224"
      height="224"
      class="size-40 rounded-full border-4 border-accent object-cover md:size-56"
    />
  </section>
</template>
