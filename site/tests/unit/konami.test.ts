import { describe, expect, it } from 'vitest'
import { LAUNCH_SEQUENCE, createSequenceMatcher } from '../../app/utils/konami'

const feed = (keys: readonly string[]) => {
  const match = createSequenceMatcher()
  return keys.map(match)
}

describe('launch key sequence', () => {
  it('fires exactly on the last key of the full sequence', () => {
    const results = feed(LAUNCH_SEQUENCE)
    expect(results.slice(0, -1).every((r) => r === false)).toBe(true)
    expect(results.at(-1)).toBe(true)
  })

  it('letters are case-insensitive', () => {
    expect(feed([...LAUNCH_SEQUENCE.slice(0, 8), 'B', 'A']).at(-1)).toBe(true)
  })

  it('a wrong key restarts the sequence', () => {
    expect(feed([...LAUNCH_SEQUENCE.slice(0, 5), 'x', ...LAUNCH_SEQUENCE.slice(5)]).at(-1)).toBe(
      false,
    )
  })

  it('a stray extra ArrowUp before the sequence still matches', () => {
    expect(feed(['ArrowUp', ...LAUNCH_SEQUENCE]).at(-1)).toBe(true)
  })

  it('fires again for a second full sequence', () => {
    const results = feed([...LAUNCH_SEQUENCE, ...LAUNCH_SEQUENCE])
    expect(results.filter(Boolean)).toHaveLength(2)
  })
})
