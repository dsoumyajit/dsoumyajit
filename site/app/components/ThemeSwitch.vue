<script setup lang="ts">
import { DAYPARTS, THEME_STORAGE_KEY, resolveDaypart, type Daypart } from '~/utils/daypart'

// Manual theme override (W1.5b). "Auto" follows the local hour (W1.4).
// The choice lasts for this browser tab only (sessionStorage, docs/05).
type Choice = 'auto' | Daypart
const OPTIONS: { value: Choice; label: string }[] = [
  { value: 'auto', label: 'Auto (time of day)' },
  ...DAYPARTS.map((d) => ({ value: d, label: d[0]!.toUpperCase() + d.slice(1) })),
]

const choice = ref<Choice>('auto')
// Hidden (but space kept, so no layout shift) until JS runs: without JS it
// couldn't do anything.
const ready = ref(false)

function readSaved(): string | null {
  try {
    return sessionStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    return null // storage blocked
  }
}

onMounted(() => {
  const saved = readSaved()
  choice.value = (DAYPARTS as readonly string[]).includes(saved ?? '') ? (saved as Daypart) : 'auto'
  ready.value = true
})

function apply() {
  try {
    if (choice.value === 'auto') sessionStorage.removeItem(THEME_STORAGE_KEY)
    else sessionStorage.setItem(THEME_STORAGE_KEY, choice.value)
  } catch {
    // Storage blocked: the theme still changes for this page view.
  }
  const saved = choice.value === 'auto' ? null : choice.value
  document.documentElement.setAttribute(
    'data-daypart',
    resolveDaypart(new Date().getHours(), saved),
  )
}
</script>

<template>
  <div :class="{ invisible: !ready }" class="flex items-center gap-2">
    <label for="theme-switch" class="font-mono text-xs tracking-widest text-muted uppercase">
      Theme
    </label>
    <select
      id="theme-switch"
      v-model="choice"
      class="rounded-md border border-muted/40 bg-surface px-2 py-1 text-sm text-ink"
      @change="apply"
    >
      <option v-for="o in OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
  </div>
</template>
