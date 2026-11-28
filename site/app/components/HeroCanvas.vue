<script setup lang="ts">
import { createParticles, mulberry32, seedFrom, step, type Particle } from '~/utils/particles'

// Generative hero background (docs/04 §Motion, docs/05). Decorative only: aria-hidden,
// never receives pointer events, faint enough that text contrast (W1.3) is kept.
// Off for prefers-reduced-motion; capped at ~30 fps; paused when off-screen or when
// the tab is hidden. Seeded by persona + day-part, coloured from the live theme.
const canvas = ref<HTMLCanvasElement>()
const { persona } = usePersona()
const FRAME_MS = 1000 / 30
const MAX_ALPHA = 0.45

let cleanup = () => {}

onMounted(() => {
  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!el || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const root = document.documentElement
  let w = 0
  let h = 0
  let particles: Particle[] = []
  let rand = Math.random
  let colors: string[] = []
  let pointer: { x: number; y: number } | null = null
  let onScreen = true
  let raf = 0
  let last = 0

  const readColors = () => {
    const css = getComputedStyle(root)
    colors = ['--accent', '--glow', '--muted'].map((v) => css.getPropertyValue(v).trim())
  }
  // Same persona + day-part + size → same field (docs/05: seeded, not by identity).
  const reseed = () => {
    rand = mulberry32(seedFrom(`${persona.value}:${root.dataset.daypart ?? 'day'}`))
    particles = createParticles(rand, w, h)
  }
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = el.clientWidth
    h = el.clientHeight
    el.width = Math.round(w * dpr)
    el.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    reseed()
  }
  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    for (const p of particles) {
      ctx.globalAlpha = p.a * MAX_ALPHA
      ctx.fillStyle = colors[p.c] ?? colors[0] ?? '#0f766e'
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const frame = (now: number) => {
    raf = 0
    if (!onScreen || document.hidden) return // resumes via the observers below
    if (now - last >= FRAME_MS) {
      step(particles, Math.min((now - last) / 1000, 0.1), w, h, pointer, rand)
      draw()
      last = now
    }
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (!raf && onScreen && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  const onPointer = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const onLeave = () => (pointer = null)
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    start()
  })
  const sizes = new ResizeObserver(resize)
  // Theme switch or day-part change: new colours and a new seed.
  const theme = new MutationObserver(() => {
    readColors()
    reseed()
  })

  readColors()
  resize()
  visibility.observe(el)
  sizes.observe(el)
  theme.observe(root, { attributes: true, attributeFilter: ['data-daypart'] })
  addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  document.addEventListener('visibilitychange', start)
  const stopPersona = watch(persona, reseed)
  start()

  cleanup = () => {
    cancelAnimationFrame(raf)
    visibility.disconnect()
    sizes.disconnect()
    theme.disconnect()
    removeEventListener('pointermove', onPointer)
    document.removeEventListener('pointerleave', onLeave)
    document.removeEventListener('visibilitychange', start)
    stopPersona()
  }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <canvas
    ref="canvas"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 -z-10 size-full"
  />
</template>
