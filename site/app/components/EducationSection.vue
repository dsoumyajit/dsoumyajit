<script setup lang="ts">
import type { Education } from '../../schema/content'

// Education (docs/04 §8) from education.yaml. Anchor #edu-<id> (docs/03).
const { education } = defineProps<{ education: Education[] }>()
</script>

<template>
  <section id="education" aria-labelledby="education-title" class="py-8 md:py-12">
    <h2 id="education-title" class="font-mono text-xs tracking-widest text-muted uppercase">
      Education
    </h2>
    <ul class="mt-6 space-y-6">
      <li v-for="e in education" :id="`edu-${e.id}`" :key="e.id" class="scroll-mt-6">
        <h3 class="font-display text-3xl">{{ e.degree }}</h3>
        <p class="mt-1 font-medium">{{ e.institution }} · {{ e.location }}</p>
        <p class="mt-1 font-mono text-xs tracking-wide text-muted">
          <time :datetime="String(e.start)">{{ e.start }}</time> –
          <time :datetime="String(e.end)">{{ e.end }}</time>
        </p>
      </li>
    </ul>
  </section>
</template>
