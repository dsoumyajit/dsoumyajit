// Generative hero (docs/04 §Motion, docs/05): an exhaust trail of dots drifting from
// the upper right (the rocket's nose) to the lower left. Pure functions, so the
// behaviour is unit-tested; HeroCanvas.vue only draws and wires browser events.

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  /** 0..1 opacity factor; the component scales it down so text stays readable. */
  a: number
  /** which palette colour (index) to use */
  c: number
}

/** FNV-1a: stable 32-bit seed from text such as "engineer:night". */
export function seedFrom(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Small deterministic PRNG (mulberry32): same seed, same sequence. */
export function mulberry32(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Roughly one dot per 9,000 px², at most 120. */
export const particleCount = (w: number, h: number) =>
  Math.max(0, Math.min(120, Math.round((w * h) / 9000)))

function spawn(rand: () => number, w: number, h: number, anywhere: boolean): Particle {
  const speed = 12 + rand() * 28 // px per second
  const angle = Math.PI * (0.72 + rand() * 0.06) // down-left, slight spread
  // The first batch fills the area; later dots enter along the right or top edge.
  let x: number
  let y: number
  if (anywhere) {
    x = rand() * w
    y = rand() * h
  } else if (rand() < 0.5) {
    x = w + 5 // right edge
    y = rand() * h
  } else {
    x = rand() * w
    y = -5 // top edge
  }
  return {
    x,
    y,
    vx: Math.cos(angle) * speed, // negative: leftwards
    vy: Math.sin(angle) * speed, // positive: downwards (canvas y grows down)
    r: 1 + rand() * 2.5,
    a: 0.35 + rand() * 0.65,
    c: Math.floor(rand() * 3),
  }
}

export function createParticles(rand: () => number, w: number, h: number): Particle[] {
  return Array.from({ length: particleCount(w, h) }, () => spawn(rand, w, h, true))
}

/** Within this distance the pointer pushes dots away. */
export const POINTER_RADIUS = 90

/**
 * Advances every dot by `dt` seconds. Dots near the pointer are pushed away; dots
 * that leave through the bottom or left edge re-enter at the top or right.
 */
export function step(
  particles: Particle[],
  dt: number,
  w: number,
  h: number,
  pointer: { x: number; y: number } | null,
  rand: () => number,
): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (pointer) {
      const dx = p.x - pointer.x
      const dy = p.y - pointer.y
      const dist = Math.hypot(dx, dy)
      if (dist > 0 && dist < POINTER_RADIUS) {
        const push = ((POINTER_RADIUS - dist) / POINTER_RADIUS) * 60 * dt
        p.x += (dx / dist) * push
        p.y += (dy / dist) * push
      }
    }
    if (p.x < -10 || p.y > h + 10 || p.x > w + 20 || p.y < -20)
      particles[i] = spawn(rand, w, h, false)
  }
}
