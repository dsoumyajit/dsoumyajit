import { afterEach, describe, expect, it, vi } from 'vitest'
import { INTRO_APP_ATTR, INTRO_CLASS, INTRO_FAILSAFE_MS, introScript } from '../../app/utils/intro'

// Runs the exact inline script text with a stand-in document and window.
function run({ reducedMotion = false, matchMediaThrows = false } = {}) {
  const classes = new Set<string>()
  const attrs = new Set<string>()
  const listeners: Record<string, (e: unknown) => void> = {}
  const doc = {
    documentElement: {
      classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) },
      hasAttribute: (a: string) => attrs.has(a),
    },
    addEventListener: (type: string, fn: (e: unknown) => void) => (listeners[type] = fn),
  }
  const win = {
    matchMedia: () => {
      if (matchMediaThrows) throw new Error('no matchMedia')
      return { matches: reducedMotion }
    },
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
  }
  new Function('document', 'window', introScript)(doc, win)
  const target = (skip: boolean) => ({
    closest: (sel: string) => (skip && sel === '[data-intro-skip]' ? {} : null),
  })
  return {
    playing: () => classes.has(INTRO_CLASS),
    click: (onSkip: boolean) => listeners.click?.({ target: target(onSkip) }),
    key: (key: string) => listeners.keydown?.({ key }),
    appTakesOver: () => attrs.add(INTRO_APP_ATTR),
  }
}

describe('intro gate (inline <head> script)', () => {
  afterEach(() => vi.useRealTimers())

  it('plays on a normal load and ends by itself (failsafe)', () => {
    vi.useFakeTimers()
    const intro = run()
    expect(intro.playing()).toBe(true)
    vi.advanceTimersByTime(INTRO_FAILSAFE_MS - 1)
    expect(intro.playing()).toBe(true)
    vi.advanceTimersByTime(1)
    expect(intro.playing()).toBe(false)
  })

  it('the failsafe stands down once the app owns the intro (replays are not cut short)', () => {
    vi.useFakeTimers()
    const intro = run()
    intro.appTakesOver()
    vi.advanceTimersByTime(INTRO_FAILSAFE_MS + 1000)
    expect(intro.playing()).toBe(true) // the app's own timer ends it, not the failsafe
  })

  it('never plays when reduced motion is requested', () => {
    expect(run({ reducedMotion: true }).playing()).toBe(false)
  })

  it('fails open: if anything throws, no intro (content stays visible)', () => {
    expect(run({ matchMediaThrows: true }).playing()).toBe(false)
  })

  it('Skip works before the app loads: click on [data-intro-skip]', () => {
    const intro = run()
    intro.click(false)
    expect(intro.playing()).toBe(true) // clicks elsewhere do nothing
    intro.click(true)
    expect(intro.playing()).toBe(false)
  })

  it('Escape skips', () => {
    const intro = run()
    intro.key('Enter')
    expect(intro.playing()).toBe(true)
    intro.key('Escape')
    expect(intro.playing()).toBe(false)
  })

  // Class name and failsafe delay are checked by the behaviour tests above (the
  // transpiler may write 6000 as 6e3, so the text itself isn't compared).
  it('stays small', () => {
    expect(new TextEncoder().encode(introScript).length).toBeLessThan(1024)
  })
})
