// Small text helpers for rendering content safely (no v-html: text stays text).

export interface Segment {
  text: string
  strong: boolean
}

/**
 * Splits `text` into plain and bold segments. Each emphasis phrase is bolded at its
 * first occurrence (the same rule the resume-match test uses). Joining all segment
 * texts always gives back `text` unchanged.
 */
export function emphasize(text: string, emphasis: readonly string[] = []): Segment[] {
  const ranges = emphasis
    .map((phrase) => ({ start: text.indexOf(phrase), end: text.indexOf(phrase) + phrase.length }))
    .filter((r) => r.start >= 0 && r.end > r.start)
    .sort((a, b) => a.start - b.start)

  const segments: Segment[] = []
  let at = 0
  for (const { start, end } of ranges) {
    if (start < at) continue // overlaps an earlier phrase: keep the first
    if (start > at) segments.push({ text: text.slice(at, start), strong: false })
    segments.push({ text: text.slice(start, end), strong: true })
    at = end
  }
  if (at < text.length) segments.push({ text: text.slice(at), strong: false })
  return segments
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2025-10" → "Oct 2025"; "present" → "Present" (the resume's format). */
export function formatYearMonth(value: string): string {
  if (value === 'present') return 'Present'
  const [year, month] = value.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}
