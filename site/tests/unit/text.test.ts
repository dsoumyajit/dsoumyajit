import { describe, expect, it } from 'vitest'
import { emphasize, formatYearMonth } from '../../app/utils/text'

const join = (s: { text: string }[]) => s.map((x) => x.text).join('')

describe('emphasize', () => {
  const text = 'Developed an MCP server, starting with the 3 most-used platforms.'

  it('returns the text as one plain segment without emphasis', () => {
    expect(emphasize(text)).toEqual([{ text, strong: false }])
  })

  it('bolds each phrase and keeps the text unchanged', () => {
    const segments = emphasize(text, ['3 most-used platforms', 'MCP server'])
    expect(segments.filter((s) => s.strong).map((s) => s.text)).toEqual([
      'MCP server',
      '3 most-used platforms',
    ])
    expect(join(segments)).toBe(text)
  })

  it('bolds only the first occurrence', () => {
    const segments = emphasize('days to days', ['days'])
    expect(segments).toEqual([
      { text: 'days', strong: true },
      { text: ' to days', strong: false },
    ])
  })

  it('ignores phrases that are missing or overlap an earlier one', () => {
    const segments = emphasize(text, ['MCP server', 'server, starting', 'not in the text'])
    expect(segments.filter((s) => s.strong).map((s) => s.text)).toEqual(['MCP server'])
    expect(join(segments)).toBe(text)
  })

  it('treats markup in content as plain text', () => {
    const segments = emphasize('a <b>tag</b> here', ['<b>tag</b>'])
    expect(segments[1]).toEqual({ text: '<b>tag</b>', strong: true })
  })
})

describe('formatYearMonth', () => {
  it.each([
    ['2025-10', 'Oct 2025'],
    ['2023-01', 'Jan 2023'],
    ['2022-08', 'Aug 2022'],
    ['present', 'Present'],
  ])('%s → %s', (input, expected) => {
    expect(formatYearMonth(input)).toBe(expected)
  })
})
