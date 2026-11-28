import { describe, expect, it } from 'vitest'
import {
  STATE_KEY,
  greetingFor,
  personaFromReferrer,
  readSavedPersona,
  resolvePersona,
  sanitizeFor,
  savePersona,
} from '../../app/utils/persona'

describe('sanitizeFor (?for= personal links)', () => {
  it.each([
    ['Acme', 'Acme'],
    ['Acme & Co.', 'Acme & Co.'],
    ['  Acme   Labs  ', 'Acme Labs'],
    ['Zoë Labs', 'Zoë Labs'], // unicode letters kept
    ['Zoë Labs', 'Zoë Labs'], // combining accent normalized
    ['株式会社テスト', '株式会社テスト'],
    ['T-Mobile', 'T-Mobile'],
    ['Acme 2026', 'Acme 2026'],
  ])('%j → %j', (input, expected) => {
    expect(sanitizeFor(input)).toBe(expected)
  })

  it.each([
    ['<script>alert(1)</script>', 'scriptalert1script'],
    ['"><img src=x onerror=alert(1)>', 'img srcx onerroralert1'],
    ["Acme'; DROP TABLE--", 'Acme DROP TABLE--'],
    ['Acme‮​Labs', 'AcmeLabs'], // bidi override and zero-width space dropped
    ['javascript:alert(1)', 'javascriptalert1'],
  ])('strips markup and control characters: %j → %j', (input, expected) => {
    const out = sanitizeFor(input)
    expect(out).toBe(expected)
    expect(out).not.toMatch(/[<>"'`=:;()/\\]/)
  })

  it('caps the length at 30 characters', () => {
    const out = sanitizeFor('A'.repeat(500))
    expect(out).toHaveLength(30)
    expect(sanitizeFor('Acme Corporation International Holdings')).toBe(
      'Acme Corporation International',
    )
  })

  it.each([null, undefined, '', '   ', '<>"\'', '&&&', '...', '😀🚀'])(
    'ignores %j (nothing readable left)',
    (input) => {
      expect(sanitizeFor(input)).toBeNull()
    },
  )
})

describe('personaFromReferrer', () => {
  it.each([
    ['https://www.linkedin.com/feed/', 'recruiter'],
    ['https://linkedin.com/in/someone', 'recruiter'],
    ['https://github.com/dsoumyajit', 'engineer'],
    ['https://gist.github.com/x', 'engineer'],
    ['https://www.google.com/', null],
    ['https://notlinkedin.com/', null], // suffix trick must not match
    ['https://linkedin.com.evil.example/', null],
    ['not a url', null],
    ['', null],
    [null, null],
  ])('%j → %j', (referrer, expected) => {
    expect(personaFromReferrer(referrer)).toBe(expected)
  })
})

describe('resolvePersona precedence: picker > ?as= > saved > referrer > explorer', () => {
  const li = 'https://www.linkedin.com/'
  it.each([
    [{ chosen: 'engineer', linkAs: 'hiring', saved: 'recruiter', referrer: li }, 'engineer'],
    [{ linkAs: 'hiring', saved: 'engineer', referrer: li }, 'hiring'],
    [{ saved: 'engineer', referrer: li }, 'engineer'],
    [{ referrer: li }, 'recruiter'],
    [{}, 'explorer'],
    [{ chosen: 'ceo', linkAs: 'admin', saved: '<x>', referrer: li }, 'recruiter'], // unknown ids ignored
    [{ linkAs: 'HIRING' }, 'explorer'], // ids are exact
  ] as const)('%j → %s', (inputs, expected) => {
    expect(resolvePersona(inputs)).toBe(expected)
  })
})

describe('saved persona (localStorage)', () => {
  const memory = () => {
    const data = new Map<string, string>()
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      data,
    }
  }
  const blocked = {
    getItem: () => {
      throw new Error('SecurityError')
    },
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }

  it('round-trips and stores only the persona', () => {
    const s = memory()
    savePersona(s, 'hiring')
    expect(s.data.get(STATE_KEY)).toBe('{"persona":"hiring"}')
    expect(readSavedPersona(s)).toBe('hiring')
  })

  it.each(['not json', '{"persona":"ceo"}', '"engineer"', '[]', 'null'])(
    'ignores junk %j',
    (stored) => {
      const s = memory()
      s.data.set(STATE_KEY, stored)
      expect(readSavedPersona(s)).toBeNull()
    },
  )

  it('never throws when storage is blocked or missing', () => {
    expect(readSavedPersona(blocked)).toBeNull()
    expect(() => savePersona(blocked, 'engineer')).not.toThrow()
    expect(readSavedPersona(null)).toBeNull()
    expect(() => savePersona(undefined, 'engineer')).not.toThrow()
  })
})

describe('greetingFor: personal link > returning > persona', () => {
  const personaGreeting = 'Welcome to mission control.'
  it.each([
    [{ forName: 'Acme', returning: true }, 'Hello, Acme team.'],
    [{ forName: null, returning: true }, 'Welcome back!'],
    [{ forName: null, returning: false }, personaGreeting],
  ])('%j → %j', (opts, expected) => {
    expect(greetingFor({ ...opts, personaGreeting })).toBe(expected)
  })
})
