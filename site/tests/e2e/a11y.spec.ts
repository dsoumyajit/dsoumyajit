import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Accessibility (docs/04, docs/08): axe must find zero WCAG A/AA violations in every
// theme, and the page must be usable by keyboard alone.

test.use({ reducedMotion: 'reduce' }) // no intro overlay: check the page itself

for (const theme of ['dawn', 'day', 'dusk', 'night'] as const) {
  test(`axe: no WCAG A/AA violations in the ${theme} theme`, async ({ page }) => {
    // The theme switch's saved choice (W1.5b), set before the page's <head> script runs.
    await page.addInitScript((t) => sessionStorage.setItem('sd:theme', t), theme)
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-daypart', theme)
    await expect(page.getByRole('group', { name: 'Viewing as' })).toBeVisible() // hydrated
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)
    expect(summary).toEqual([])
  })
}

test('keyboard: the first Tab reaches "Skip to content", which moves focus to main', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('group', { name: 'Viewing as' })).toBeVisible()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible() // visible on focus (W1.5a)
  await page.keyboard.press('Enter')
  await expect(page.locator('main#main')).toBeFocused()
})

test('keyboard: map systems can be reached, pinned with Enter and cleared with Escape', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the diagram is shown from tablet width up; phones use the card list')
  await page.goto('/#flight-path')
  // Names start with the visible text (WCAG 2.5.3), e.g. "Schema-driven API api, Contributed".
  const nodes = page.getByRole('button', { name: /, (Owned|Contributed|Context)$/ })
  await expect(nodes).toHaveCount(8)
  await nodes.first().focus()
  await page.keyboard.press('Tab')
  await expect(nodes.nth(1)).toBeFocused() // Tab moves through the systems in order
  await page.keyboard.press('Enter')
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true')
  const panel = page.locator('#flight-path [aria-live]')
  await expect(panel).toContainText('Campaign launcher')
  await page.keyboard.press('Escape')
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'false')
})

test('keyboard: the persona picker works with arrow keys', async ({ page }) => {
  await page.goto('/')
  const explorer = page.getByRole('radio', { name: 'Just exploring' })
  await expect(explorer).toBeChecked()
  await explorer.focus()
  await page.keyboard.press('ArrowLeft') // native radio group: moves and selects
  await expect(page.getByRole('radio', { name: 'Engineer' })).toBeChecked()
  await expect(
    page.getByRole('navigation', { name: 'Start here' }).getByRole('link').first(),
  ).toHaveText('Flight path')
})
