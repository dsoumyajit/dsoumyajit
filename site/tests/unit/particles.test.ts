import { describe, expect, it } from 'vitest'
import {
  POINTER_RADIUS,
  createParticles,
  mulberry32,
  particleCount,
  seedFrom,
  step,
} from '../../app/utils/particles'

const W = 800
const H = 500

describe('seeding (persona + day-part, docs/05)', () => {
  it('is deterministic: same seed, same field', () => {
    const a = createParticles(mulberry32(seedFrom('engineer:night')), W, H)
    const b = createParticles(mulberry32(seedFrom('engineer:night')), W, H)
    expect(a).toEqual(b)
  })

  it('differs between persona/day-part combinations', () => {
    const a = createParticles(mulberry32(seedFrom('engineer:night')), W, H)
    const b = createParticles(mulberry32(seedFrom('recruiter:night')), W, H)
    expect(a[0]).not.toEqual(b[0])
    expect(seedFrom('engineer:night')).not.toBe(seedFrom('engineer:day'))
  })

  it('PRNG stays within [0, 1)', () => {
    const rand = mulberry32(42)
    for (let i = 0; i < 10_000; i++) {
      const v = rand()
      expect(v >= 0 && v < 1).toBe(true)
    }
  })
})

describe('particles', () => {
  it('count scales with area and is capped at 120', () => {
    expect(particleCount(W, H)).toBe(44)
    expect(particleCount(3840, 2160)).toBe(120)
    expect(particleCount(0, 0)).toBe(0)
  })

  it('start inside the area and drift down-left', () => {
    const ps = createParticles(mulberry32(1), W, H)
    for (const p of ps) {
      expect(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H).toBe(true)
      expect(p.vx).toBeLessThan(0)
      expect(p.vy).toBeGreaterThan(0)
    }
  })

  it('re-enter only along the right or top edge after leaving (no pop-in mid-area)', () => {
    const rand = mulberry32(7)
    const ps = createParticles(rand, W, H)
    for (let t = 0; t < 2000; t++) {
      const before = ps.map((p) => ({ ...p }))
      step(ps, 1 / 30, W, H, null, rand)
      ps.forEach((p, i) => {
        const respawned = Math.abs(p.x - before[i]!.x) > 50 || Math.abs(p.y - before[i]!.y) > 50
        if (respawned) expect(p.x === W + 5 || p.y === -5).toBe(true)
        expect(p.x >= -10 && p.x <= W + 20 && p.y >= -20 && p.y <= H + 10).toBe(true)
      })
    }
  })

  it('the pointer pushes nearby dots away and ignores far ones', () => {
    const near = { x: 100, y: 100, vx: 0, vy: 0, r: 2, a: 1, c: 0 }
    const far = { x: 400, y: 400, vx: 0, vy: 0, r: 2, a: 1, c: 0 }
    const pointer = { x: 120, y: 100 }
    step([near, far], 0.1, W, H, pointer, mulberry32(1))
    expect(Math.hypot(near.x - pointer.x, near.y - pointer.y)).toBeGreaterThan(20)
    expect(near.x).toBeLessThan(100) // pushed left, away from the pointer
    expect(far).toMatchObject({ x: 400, y: 400 })
    expect(POINTER_RADIUS).toBeGreaterThan(20)
  })
})
