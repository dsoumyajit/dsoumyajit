import { afterEach, describe, expect, it, vi } from 'vitest'
import { DAYPARTS, daypartForHour, daypartScript, type Daypart } from '../../app/utils/daypart'

// Expected day-part for every local hour 0–23 (D16: start included, end excluded).
// (one line per day-part range; prettier-ignore keeps that layout)
// prettier-ignore
const EXPECTED: Daypart[] = [
  'night', 'night', 'night', 'night', 'night', // 0–4
  'dawn', 'dawn', 'dawn', // 5–7
  'day', 'day', 'day', 'day', 'day', 'day', 'day', 'day', 'day', // 8–16
  'dusk', 'dusk', 'dusk', // 17–19
  'night', 'night', 'night', 'night', // 20–23
]

describe('daypartForHour', () => {
  it.each(EXPECTED.map((part, hour) => [hour, part] as const))('hour %i → %s', (hour, part) => {
    expect(daypartForHour(hour)).toBe(part)
  })

  it('uses every theme that exists in the stylesheet', () => {
    expect([...new Set(EXPECTED)].sort()).toEqual([...DAYPARTS].sort())
  })
})

describe('inline <head> script', () => {
  afterEach(() => vi.useRealTimers())

  // Runs the exact script text that ships in the page, with a stand-in document.
  function runScriptAt(hour: number): string | undefined {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 15, hour, 30)) // local time
    let attribute: string | undefined
    const fakeDocument = {
      documentElement: {
        setAttribute: (name: string, value: string) => {
          if (name === 'data-daypart') attribute = value
        },
      },
    }
    new Function('document', daypartScript)(fakeDocument)
    return attribute
  }

  it.each([
    [4, 'night'],
    [5, 'dawn'],
    [8, 'day'],
    [17, 'dusk'],
    [20, 'night'],
  ] as const)('at %i:30 sets data-daypart="%s"', (hour, part) => {
    expect(runScriptAt(hour)).toBe(part)
  })

  it('stays tiny (personalization inline budget is 3 KB)', () => {
    expect(new TextEncoder().encode(daypartScript).length).toBeLessThan(1024)
  })
})
