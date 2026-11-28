import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// WCAG 2.x contrast check for every theme's text pairs (docs/04-design-spec.md, D15).
// Colours are read from the real stylesheet, so editing a colour there re-runs this check.

const CSS_PATH = fileURLToPath(new URL('../../app/assets/css/main.css', import.meta.url))
const THEMES = ['dawn', 'day', 'dusk', 'night'] as const
const TOKENS = ['bg', 'surface', 'ink', 'muted', 'accent', 'glow'] as const
// Text colours that must be readable on each background. `glow` is decorative only.
const TEXT = ['ink', 'muted', 'accent'] as const
const BACKGROUNDS = ['bg', 'surface'] as const
const AA_NORMAL_TEXT = 4.5

type Theme = (typeof THEMES)[number]
type Palette = Record<(typeof TOKENS)[number], string>

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (!m) throw new Error(`Expected #rrggbb, got "${hex}"`)
  const [r, g, b] = m.slice(1).map((h) => {
    const c = parseInt(h, 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio (1 to 21). Not rounded: 4.47 fails 4.5. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Reads each `[data-daypart='<theme>'] { --token: #hex; … }` block from the stylesheet. */
function readPalettes(css: string): Record<Theme, Palette> {
  const result = {} as Record<Theme, Palette>
  for (const theme of THEMES) {
    const block = new RegExp(`\\[data-daypart='${theme}'\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1]
    if (!block) throw new Error(`Theme "${theme}" not found in main.css`)
    const palette = {} as Palette
    for (const token of TOKENS) {
      const value = new RegExp(`--${token}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(block)?.[1]
      if (!value) throw new Error(`Theme "${theme}" is missing --${token} (#rrggbb)`)
      palette[token] = value
    }
    result[theme] = palette
  }
  return result
}

describe('contrast maths', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#ffffff', '#ffffff')).toBe(1)
    expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2) // the classic AA-passing grey
    expect(contrast('#ffffff', '#000000')).toBe(contrast('#000000', '#ffffff')) // order-free
  })

  it('rejects colours it cannot check', () => {
    expect(() => luminance('#fff')).toThrow()
    expect(() => luminance('teal')).toThrow()
  })
})

describe('theme text contrast (WCAG AA, 4.5:1)', () => {
  const palettes = readPalettes(readFileSync(CSS_PATH, 'utf8'))

  for (const theme of THEMES) {
    for (const text of TEXT) {
      for (const background of BACKGROUNDS) {
        it(`${theme}: ${text} on ${background}`, () => {
          const { [text]: fg, [background]: bg } = palettes[theme]
          const ratio = contrast(fg, bg)
          expect(
            ratio,
            `${theme} ${text} ${fg} on ${background} ${bg} = ${ratio.toFixed(2)}:1`,
          ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
        })
      }
    }
  }
})
