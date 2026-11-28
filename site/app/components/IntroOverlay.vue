<script setup lang="ts">
import { INTRO_CLASS } from '~/utils/intro'

// Intro overlay (docs/04 §1, D4). Shown purely by CSS while <html> has the "intro"
// class, which the <head> script sets before first paint (or never, for reduced
// motion). Skip and Escape already work from that script; this component adds the
// planned ~4 s length and keyboard focus on Skip. The launch animation is W6.1b.
const DURATION_MS = 4000
const skip = ref<HTMLButtonElement>()
let timer: ReturnType<typeof setTimeout> | undefined

function end() {
  document.documentElement.classList.remove(INTRO_CLASS)
  clearTimeout(timer)
  removeEventListener('keydown', onKey)
  // Don't leave keyboard focus on the now-hidden button: the next Tab should start
  // from the top of the page (the skip-to-content link).
  if (document.activeElement === skip.value) skip.value?.blur()
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && end()

onMounted(() => {
  if (!document.documentElement.classList.contains(INTRO_CLASS)) return
  skip.value?.focus({ preventScroll: true })
  timer = setTimeout(end, DURATION_MS)
  addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <div
    class="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-6 bg-bg in-[.intro]:flex"
  >
    <!-- The logo: quarter-disc "rocket" with its dot trail (docs/assets/logo.svg). -->
    <svg viewBox="-50 -50 100 100" class="size-40" aria-hidden="true">
      <path d="M3 -3 L37 -3 A34 34 0 0 0 3 -37 Z" class="fill-accent" />
      <g class="fill-ink">
        <circle cx="-11" cy="11" r="5.5" />
        <circle cx="-22" cy="11" r="5" />
        <circle cx="-33" cy="11" r="4" />
        <circle cx="-11" cy="22" r="5" />
        <circle cx="-22" cy="22" r="4.5" />
        <circle cx="-11" cy="33" r="4" />
      </g>
    </svg>
    <p class="font-mono text-xs tracking-widest text-muted uppercase" aria-hidden="true">
      Launch sequence
    </p>
    <button
      ref="skip"
      type="button"
      data-intro-skip
      class="absolute right-6 bottom-6 rounded-md border border-muted/40 px-4 py-2 text-sm"
      @click="end"
    >
      Skip intro
    </button>
  </div>
</template>

<style>
/* No scrolling behind the overlay while it plays. */
html.intro {
  overflow: hidden;
}
</style>
