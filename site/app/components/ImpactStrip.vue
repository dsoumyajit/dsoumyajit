<script setup lang="ts">
import type { ImpactStat, Role } from '../../schema/content'

// Impact strip (docs/04 §3): the active persona's highlighted stats, in its order.
// Numbers use the sans font, not the display serif (D20: its "1" looks like "l").
const { stats, roles, highlight } = defineProps<{
  stats: ImpactStat[]
  roles: Role[]
  /** Stat ids, most important first (personas.yaml). */
  highlight: string[]
}>()

const byId = new Map(stats.map((s) => [s.id, s]))
const roleTitle = new Map(roles.map((r) => [r.id, r.title]))
// Content validation guarantees every id exists; filter keeps the types honest.
const shown = highlight.map((id) => byId.get(id)).filter((s): s is ImpactStat => !!s)
</script>

<template>
  <section id="impact" aria-labelledby="impact-title" class="py-8 md:py-12">
    <h2 id="impact-title" class="font-mono text-xs tracking-widest text-muted uppercase">Impact</h2>
    <ul class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <li v-for="stat in shown" :key="stat.id">
        <!-- The whole tile links to the role it comes from in the timeline (W3.3a). -->
        <a
          :href="`#exp-${stat.source}`"
          class="group flex h-full flex-col rounded-lg border-t-2 border-accent bg-surface p-4 transition-shadow hover:shadow-md"
        >
          <span class="text-2xl font-semibold text-accent tabular-nums">{{ stat.value }}</span>
          <span class="mt-1 font-medium">{{ stat.label }}</span>
          <span class="mt-auto pt-3 font-mono text-xs text-muted group-hover:underline">
            {{ roleTitle.get(stat.source) }}<span aria-hidden="true"> →</span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>
