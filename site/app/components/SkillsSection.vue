<script setup lang="ts">
import type { SkillGroup } from '../../schema/content'

// Skills (docs/04 §6): every group and item from skills.yaml, in file order (the
// resume's order). Each group has an anchor #skills-<groupId> (docs/03).
const { groups } = defineProps<{ groups: SkillGroup[] }>()
</script>

<template>
  <section id="skills" aria-labelledby="skills-title" class="py-8 md:py-12">
    <h2 id="skills-title" class="font-mono text-xs tracking-widest text-muted uppercase">Skills</h2>
    <div class="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
      <div v-for="group in groups" :id="`skills-${group.id}`" :key="group.id" class="scroll-mt-6">
        <h3 class="font-medium">{{ group.label }}</h3>
        <ul class="mt-2 flex flex-wrap gap-2">
          <li
            v-for="item in group.items"
            :key="item"
            class="rounded-full border border-muted/40 bg-surface px-3 py-1 text-sm"
          >
            {{ item }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
