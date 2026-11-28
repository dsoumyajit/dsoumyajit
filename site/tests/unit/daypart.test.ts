import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DAYPARTS,
  THEME_STORAGE_KEY,
  daypartScript,
  resolveDaypart,
  type Daypart,
} from '../../app/utils/daypart'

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

describe('resolveDaypart', () => {
  it.each(EXPECTED.map((part, hour) => [hour, part] as const))('hour %i → %s', (hour, part) => {
    expect(resolveDaypart(hour, null)).toBe(part)
  })

  it.each(DAYPARTS)('a saved "%s" wins over the hour', (saved) => {
    for (let hour = 0; hour < 24; hour++) expect(resolveDaypart(hour, saved)).toBe(saved)
  })

  it.each(['', 'auto', 'DAY', 'purple', '__proto__', 'night '])(
    'ignores an invalid saved value %j',
    (saved) => {
      expect(resolveDaypart(10, saved)).toBe('day')
    },
  )

  it('uses every theme that exists in the stylesheet', () => {
    expect([...new Set(EXPECTED)].sort()).toEqual([...DAYPARTS].sort())
  })
})

describe('inline <head> script', () => {
  afterEach(() => vi.useRealTimers())

  // Runs the exact script text that ships in the page, with a stand-in document
  // and sessionStorage. `saved` is the stored choice; 'blocked' makes storage throw.
  function runScript(hour: number, saved: string | null | 'blocked' = null): string | undefined {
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
    const fakeStorage = {
      getItem: (key: string) => {
        if (saved === 'blocked') throw new Error('SecurityError: storage blocked')
        return key === THEME_STORAGE_KEY ? saved : null
      },
    }
    new Function('document', 'sessionStorage', daypartScript)(fakeDocument, fakeStorage)
    return attribute
  }

  it.each([
    [4, 'night'],
    [5, 'dawn'],
    [8, 'day'],
    [17, 'dusk'],
    [20, 'night'],
  ] as const)('with no choice, at %i:30 sets data-daypart="%s"', (hour, part) => {
    expect(runScript(hour)).toBe(part)
  })

  it('uses a saved choice (no flash after reload)', () => {
    expect(runScript(10, 'night')).toBe('night')
  })

  it('ignores a tampered saved value', () => {
    expect(runScript(10, '<img onerror=alert(1)>')).toBe('day')
  })

  it('falls back to the hour when storage is blocked', () => {
    expect(runScript(18, 'blocked')).toBe('dusk')
  })

  it('stays tiny (personalization inline budget is 3 KB)', () => {
    expect(new TextEncoder().encode(daypartScript).length).toBeLessThan(1024)
  })
})
