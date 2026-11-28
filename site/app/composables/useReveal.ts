/**
 * Subtle scroll reveals (docs/04 §Motion). Sections that start below the fold fade and
 * rise in once as they scroll into view. Nothing is hidden without JS, with reduced
 * motion, or for sections already on screen at load (no flash of hidden content);
 * movement uses transform, so it never counts as layout shift.
 */
export function useReveal(selector = 'main > section') {
  let io: IntersectionObserver | undefined
  // Lifecycle hooks must be registered during setup, not inside onMounted.
  onBeforeUnmount(() => io?.disconnect())
  onMounted(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('reveal-in')
          observer.unobserve(entry.target)
        }
      },
      // Any visible pixel reveals: a bottom margin could leave the last section stuck
      // hidden when the page can't scroll any further.
      { threshold: 0 },
    )
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      if (el.getBoundingClientRect().top < innerHeight) continue // already visible
      el.classList.add('reveal')
      observer.observe(el)
    }
    io = observer
  })
}
