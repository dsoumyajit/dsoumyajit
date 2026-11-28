<script setup lang="ts">
import { INTRO_APP_ATTR, INTRO_CLASS } from '~/utils/intro'
import { createSequenceMatcher } from '~/utils/konami'

// Intro overlay (docs/04 §1, D4). Shown purely by CSS while <html> has the "intro"
// class, which the <head> script sets before first paint (or never, for reduced
// motion). Skip and Escape already work from that script; this component plays the
// launch animation (GSAP, W6.1b), focuses Skip, and caps the length at ~4 s.
// Surprise (W6.3b): typing ↑↑↓↓←→←→ B A replays the launch (not with reduced motion).
const DURATION_MS = 4000 // backstop if the animation can't load
const root = ref<HTMLElement>()
const rocket = ref<SVGGElement>()
const label = ref<HTMLElement>()
const skip = ref<HTMLButtonElement>()
let timer: ReturnType<typeof setTimeout> | undefined
let timeline: { kill: () => void } | undefined

function end() {
  timeline?.kill()
  document.documentElement.classList.remove(INTRO_CLASS)
  clearTimeout(timer)
  removeEventListener('keydown', onKey)
  // Don't leave keyboard focus on the now-hidden button: the next Tab should start
  // from the top of the page (the skip-to-content link).
  if (document.activeElement === skip.value) skip.value?.blur()
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && end()

/** ~3.8 s: dots ignite under a countdown, the rocket lifts off, the overlay fades. */
async function play() {
  // Imported only when the intro plays. Nuxt adds an idle-priority prefetch hint for
  // this file, so it's usually ready in time; reduced-motion visitors may download it
  // in the background but never run it.
  const { gsap } = await import('gsap')
  if (!document.documentElement.classList.contains(INTRO_CLASS)) return // skipped already
  const dots = rocket.value!.querySelectorAll('circle')
  // A replay starts from leftovers of the last run (faded overlay, moved rocket).
  gsap.set([root.value!, rocket.value!, ...dots], { clearProps: 'all' })
  const say = (text: string) => () => {
    if (label.value) label.value.textContent = text
  }
  const tl = gsap.timeline({ onComplete: end })
  tl.from(dots, { opacity: 0, scale: 0, transformOrigin: 'center', stagger: 0.12, duration: 0.3 })
    .call(say('T-3'), [], 0)
    .call(say('T-2'), [], 0.6)
    .call(say('T-1'), [], 1.2)
    .to(rocket.value!, { x: 0.6, yoyo: true, repeat: 5, duration: 0.05 }, 1.2) // ignition shake
    .call(say('Liftoff'), [], 1.8)
    .to(rocket.value!, { y: -140, duration: 1.3, ease: 'power2.in' }, 1.8)
    .to(dots, { y: 30, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power1.out' }, 1.9)
    .to(root.value!, { opacity: 0, duration: 0.5 }, 3.3)
  timeline = tl
}

/** Runs the intro (the class is already set on first load; a replay sets it). */
function launch() {
  document.documentElement.classList.add(INTRO_CLASS)
  skip.value?.focus({ preventScroll: true })
  clearTimeout(timer)
  timer = setTimeout(end, DURATION_MS)
  addEventListener('keydown', onKey)
  play().catch(() => {}) // animation failing to load must never block the page
}

const matches = createSequenceMatcher()
const onSecret = (e: KeyboardEvent) => {
  if (!matches(e.key)) return
  const playing = document.documentElement.classList.contains(INTRO_CLASS)
  if (!playing && !matchMedia('(prefers-reduced-motion: reduce)').matches) launch()
}

onMounted(() => {
  document.documentElement.setAttribute(INTRO_APP_ATTR, '') // the app owns timing now
  addEventListener('keydown', onSecret)
  if (document.documentElement.classList.contains(INTRO_CLASS)) launch()
})
onBeforeUnmount(() => {
  timeline?.kill()
  clearTimeout(timer)
  removeEventListener('keydown', onKey)
  removeEventListener('keydown', onSecret)
})
</script>

<template>
  <div
    ref="root"
    class="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-6 overflow-hidden bg-bg in-[.intro]:flex"
  >
    <!-- The logo: quarter-disc "rocket" with its dot trail (docs/assets/logo.svg). -->
    <svg viewBox="-50 -50 100 100" class="size-40 overflow-visible" aria-hidden="true">
      <g ref="rocket">
        <path d="M3 -3 L37 -3 A34 34 0 0 0 3 -37 Z" class="fill-accent" />
        <g class="fill-ink">
          <circle cx="-11" cy="11" r="5.5" />
          <circle cx="-22" cy="11" r="5" />
          <circle cx="-33" cy="11" r="4" />
          <circle cx="-11" cy="22" r="5" />
          <circle cx="-22" cy="22" r="4.5" />
          <circle cx="-11" cy="33" r="4" />
        </g>
      </g>
    </svg>
    <p
      ref="label"
      class="font-mono text-xs tracking-widest text-muted uppercase tabular-nums"
      aria-hidden="true"
    >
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
