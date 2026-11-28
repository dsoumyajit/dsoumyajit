import { expect, test } from '@playwright/test'

// Smoke (docs/08): the static page renders every section, with and without JS, and
// the things earlier chunks could only check indirectly now run in a real browser.

const SECTIONS = [
  'summary',
  'impact',
  'flight-path',
  'experience',
  'skills',
  'education',
  'contact',
]

test('all core content is in the page without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto('/')
  await expect(page).toHaveTitle('Soumyajit Das')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Soumyajit Das')
  for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toBeAttached()
  // No intro without JS, and no JS-only controls left visible.
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeHidden()
  await expect(page.getByRole('button', { name: /Take the tour/ })).toBeHidden()
})

test.describe('with JavaScript', () => {
  test.use({ reducedMotion: 'reduce' }) // no intro, no canvas: test the page itself

  test('hydrates without errors and keeps the day-part theme (W1.4)', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto('/')
    // Hydration is done once the JS-only picker becomes visible.
    await expect(page.getByRole('group', { name: 'Viewing as' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-daypart', /^(dawn|day|dusk|night)$/)
    expect(errors).toEqual([])
  })

  test('a personal link greets the team and picks the persona', async ({ page }) => {
    await page.goto('/?for=Acme&as=recruiter')
    await expect(page.locator('#summary p').first()).toHaveText('Hello, Acme team.')
    await expect(page.getByRole('radio', { name: 'Recruiter' })).toBeChecked()
    await expect(page.getByRole('navigation', { name: 'Start here' }).getByRole('link')).toHaveText(
      ['Summary', 'Impact', 'Experience', 'Skills'],
    )
  })
})

test('the intro plays, then Skip by keyboard ends it', async ({ page }) => {
  await page.goto('/')
  const skip = page.getByRole('button', { name: 'Skip intro' })
  await expect(skip).toBeVisible()
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(skip).toBeHidden()
  await expect(page.locator('html')).not.toHaveClass(/\bintro\b/)
})
