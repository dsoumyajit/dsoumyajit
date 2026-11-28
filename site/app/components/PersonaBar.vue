<script setup lang="ts">
import type { Persona } from '../../schema/content'
import type { PersonaId, SectionId } from '../../schema/ids'

// Persona picker + "Start here" quick-nav (docs/05, D14). Picking a persona only
// changes the link order here, the highlighted stats and the map tour; sections
// never move and no fact changes.
const { personas, active, sections } = defineProps<{
  personas: Persona[]
  active: Persona
  /** Sections that exist on the page (projects is absent while empty). */
  sections: readonly SectionId[]
}>()
const emit = defineEmits<{ choose: [id: PersonaId] }>()

const LABELS: Record<SectionId, string> = {
  summary: 'Summary',
  impact: 'Impact',
  'flight-path': 'Flight path',
  experience: 'Experience',
  skills: 'Skills',
  projects: 'Projects',
  education: 'Education',
  contact: 'Contact',
}
const startHere = computed(() => active.sectionOrder.filter((id) => sections.includes(id)))

// The picker needs JS; keep its space but hide it until then (no dead controls).
const ready = ref(false)
onMounted(() => (ready.value = true))
</script>

<template>
  <div
    class="flex flex-col gap-4 border-y border-muted/30 py-4 md:flex-row md:items-center md:gap-8"
  >
    <fieldset :class="{ invisible: !ready }" class="flex flex-wrap items-center gap-2">
      <legend class="float-left mr-2 font-mono text-xs tracking-widest text-muted uppercase">
        Viewing as
      </legend>
      <label
        v-for="p in personas"
        :key="p.id"
        class="cursor-pointer rounded-full border px-3 py-1 text-sm has-checked:border-accent has-checked:bg-accent has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        :class="p.id === active.id ? '' : 'border-muted/40'"
      >
        <input
          type="radio"
          name="persona"
          class="sr-only"
          :value="p.id"
          :checked="p.id === active.id"
          @change="emit('choose', p.id)"
        />
        {{ p.label }}
      </label>
    </fieldset>

    <nav aria-label="Start here" class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span class="font-mono text-xs tracking-widest text-muted uppercase">Start here</span>
      <a
        v-for="id in startHere"
        :key="id"
        :href="`#${id}`"
        class="text-accent underline-offset-4 hover:underline"
        >{{ LABELS[id] }}</a
      >
    </nav>
  </div>
</template>
