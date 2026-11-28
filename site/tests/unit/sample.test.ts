import { describe, expect, it } from 'vitest'

// Placeholder that proves the test runner and TypeScript work.
// Replace it with real tests from W1.3 (contrast) and W1.4 (day-part) onward.
describe('test setup', () => {
  it('runs TypeScript tests', () => {
    const sum = (a: number, b: number): number => a + b
    expect(sum(2, 3)).toBe(5)
  })
})
