import { describe, expect, it } from 'vitest'
import { makeLink } from '../../scripts/make-link.ts'
import { sanitizeFor } from '../../app/utils/persona'

const SITE = 'https://dsoumyajit.in/'

describe('makeLink', () => {
  it('builds the link from docs/05', () => {
    expect(makeLink(SITE, 'Acme', 'hiring')).toBe('https://dsoumyajit.in/?for=Acme&as=hiring')
    expect(makeLink(SITE, 'Acme')).toBe('https://dsoumyajit.in/?for=Acme')
  })

  it('URL-encodes the name (& → %26, space → %20)', () => {
    expect(makeLink(SITE, 'Acme & Co.', 'engineer')).toBe(
      'https://dsoumyajit.in/?for=Acme%20%26%20Co.&as=engineer',
    )
  })

  // The real check: what the browser reads back shows exactly the typed name.
  it.each(['Acme', 'Acme & Co.', 'Zoë Labs', 'T-Mobile', '株式会社テスト', 'A'.repeat(30)])(
    '%j survives the round trip to the page',
    (name) => {
      const shown = sanitizeFor(new URL(makeLink(SITE, name)).searchParams.get('for'))
      expect(shown).toBe(name)
    },
  )

  it.each([
    ['<b>Acme</b>', 'would show "bAcmeb"'],
    ['A'.repeat(31), 'at most 30 characters'],
    ['Very Long Company Name International', 'at most 30 characters'],
    ['<>', 'nothing the site can show'],
    ['   ', 'nothing the site can show'],
  ])('refuses %j', (name, message) => {
    expect(() => makeLink(SITE, name)).toThrow(message)
  })

  it('refuses an unknown persona', () => {
    expect(() => makeLink(SITE, 'Acme', 'ceo')).toThrow(
      'Unknown persona "ceo". Use one of: recruiter, hiring, engineer, explorer.',
    )
  })
})
