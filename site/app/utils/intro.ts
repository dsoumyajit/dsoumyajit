// Intro gate (docs/04, D4): plays on every load, Skip on every load, nothing remembered.
// Runs in <head> before first paint so the overlay never flashes in late. It's
// skipped entirely for prefers-reduced-motion, and the page content is always in the
// HTML underneath, so no-JS visitors and crawlers never see an intro at all.

export const INTRO_CLASS = 'intro'
/** The overlay removes itself after this, even if the app's JS never loads. */
export const INTRO_FAILSAFE_MS = 6000

// Must stay self-contained (its source text is inlined into <head>). Skip works from
// here, before Vue loads: any click on [data-intro-skip], or Escape.
export function startIntro(doc: Document, win: Window): boolean {
  try {
    if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    const root = doc.documentElement
    const end = () => root.classList.remove('intro')
    root.classList.add('intro')
    win.setTimeout(end, 6000)
    doc.addEventListener('click', (e) => {
      const target = e.target as Element | null
      if (target && target.closest && target.closest('[data-intro-skip]')) end()
    })
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') end()
    })
    return true
  } catch {
    return false // anything unexpected: no intro, content stays visible
  }
}

export const introScript = `(${startIntro.toString()})(document,window)`
