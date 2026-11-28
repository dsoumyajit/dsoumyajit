import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { findPhoneNumbers, validateContent } from '../../scripts/validate-content.ts'

const CONTENT = fileURLToPath(new URL('../../content', import.meta.url))
const RESUME = fileURLToPath(new URL('../../../docs/resume.md', import.meta.url))

describe('findPhoneNumbers', () => {
  it.each([
    '2019 – 2023',
    'Jul 2023 – Oct 2025',
    '30–40 MB to KBs',
    '30–40 min to 5–10 min',
    '2026-11-28',
    '2023-07 2025-10',
    'Meta, Google, DV360',
    '3.5+ years, ~80%, ~100 legacy modules, 2 to 4 months',
  ])('does not flag %j', (text) => {
    expect(findPhoneNumbers(text)).toEqual([])
  })

  it('finds nothing in the whole resume', () => {
    expect(findPhoneNumbers(readFileSync(RESUME, 'utf8'))).toEqual([])
  })

  it.each([
    '+91 98765 43210',
    '+919876543210',
    '9876543210',
    '098765 43210',
    '98765-43210',
    '(080) 2345-6789',
    '+1 (415) 555-0123',
    '1234-56-7890', // not a date: month 56
    '2026-11-28 9876543210', // a date next to a number
  ])('flags %j', (text) => {
    expect(findPhoneNumbers(`call ${text} today`)).toHaveLength(1)
  })
})

describe('validateContent', () => {
  let dir: string
  /** A throwaway copy of the real content, changed by `edit`. */
  function copyWith(edit: (dir: string) => void): string[] {
    dir = mkdtempSync(join(tmpdir(), 'content-'))
    cpSync(CONTENT, dir, { recursive: true })
    edit(dir)
    return validateContent(dir)
  }
  const append = (file: string, text: string) => (d: string) =>
    writeFileSync(join(d, file), readFileSync(join(d, file), 'utf8') + text)
  const replace = (file: string, from: string, to: string) => (d: string) => {
    const before = readFileSync(join(d, file), 'utf8')
    expect(before).toContain(from) // the edit must really happen
    writeFileSync(join(d, file), before.replace(from, to))
  }
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }))

  it('the real content is valid (projects.yaml and changelog.yaml may be absent)', () => {
    expect(validateContent(CONTENT)).toEqual([])
  })

  it.each([
    [
      'a phone number in a comment',
      append('profile.yaml', '# mobile: +91 98765 43210\n'),
      'profile.yaml: looks like a phone number',
    ],
    [
      'a misspelled file name',
      (d: string) => writeFileSync(join(d, 'profle.yaml'), 'name: x\n'),
      'profle.yaml: unknown content file',
    ],
    [
      'a required file missing',
      (d: string) => unlinkSync(join(d, 'profile.yaml')),
      'profile.yaml: missing',
    ],
    ['broken YAML', append('skills.yaml', 'groups: [\n'), 'skills.yaml: invalid YAML'],
    [
      'a schema error',
      replace('profile.yaml', 'https://dsoumyajit.in/', 'http://dsoumyajit.in/'),
      'profile.yaml: links.site: must be an https:// URL',
    ],
    [
      'a map node with an unknown role',
      replace(
        'architecture.yaml',
        'roleIds: [associate-product-engineer]',
        'roleIds: [staff-engineer]',
      ),
      'architecture.yaml: node "monitoring": unknown role "staff-engineer"',
    ],
    [
      'a persona highlighting an unknown stat',
      replace('personas.yaml', 'site-launch]', 'uptime-99]'),
      'personas.yaml: persona "hiring": unknown stat "uptime-99"',
    ],
    [
      'a stat not listed by its role',
      replace(
        'experience.yaml',
        'stats: [new-platform-support, onboarding-time, site-launch]',
        'stats: [new-platform-support, onboarding-time]',
      ),
      'stat "site-launch" is not listed in role "product-engineer"',
    ],
  ] as const)('reports %s', (_, edit, expected) => {
    expect(copyWith(edit).join('\n')).toContain(expected)
  })
})
