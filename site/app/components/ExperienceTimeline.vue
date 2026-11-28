<script setup lang="ts">
import type { Role } from '../../schema/content'
import { emphasize, formatYearMonth } from '~/utils/text'

// Experience timeline (docs/04 §5): every role and every bullet from experience.yaml,
// newest first (file order). The Oct 2025 overlap between the two DeltaX roles is
// real and shown as-is. Each role has an anchor #exp-<roleId> (docs/03).
const { roles } = defineProps<{ roles: Role[] }>()
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="py-8 md:py-12">
    <h2 id="experience-title" class="font-mono text-xs tracking-widest text-muted uppercase">
      Experience
    </h2>
    <ol class="mt-6 border-l border-muted/40">
      <li
        v-for="role in roles"
        :id="`exp-${role.id}`"
        :key="role.id"
        class="relative scroll-mt-6 pb-10 pl-6 last:pb-0"
      >
        <!-- Timeline dot: decorative. -->
        <span
          aria-hidden="true"
          class="absolute top-2 -left-1.5 size-3 rounded-full border-2 border-accent bg-bg"
        />
        <h3 class="font-display text-3xl">{{ role.title }}</h3>
        <p class="mt-1 font-medium">{{ role.org }} · {{ role.location }}</p>
        <p class="mt-1 font-mono text-xs tracking-wide text-muted uppercase">
          <time :datetime="role.start">{{ formatYearMonth(role.start) }}</time>
          –
          <time v-if="role.end !== 'present'" :datetime="role.end">{{
            formatYearMonth(role.end)
          }}</time>
          <template v-else>Present</template>
        </p>
        <ul class="mt-4 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed marker:text-accent">
          <li v-for="(bullet, i) in role.bullets" :key="i">
            <template v-for="(part, j) in emphasize(bullet.text, bullet.emphasis)" :key="j">
              <strong v-if="part.strong" class="font-semibold">{{ part.text }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </li>
        </ul>
      </li>
    </ol>
  </section>
</template>
