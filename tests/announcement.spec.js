import { test, expect, realErrors } from './fixtures.js'

// Only Founders "upcoming event" popup (decision D-045): opens on arrival once per session, closes with ✕ / Esc /
// backdrop, a pill reopens it, buttons lead to the query form and the last edition's gallery. Runs on every project.
const dialog = (page) => page.getByRole('dialog', { name: 'Only Founders' })

test.describe('Only Founders announcement', () => {
  test('opens on arrival, fits the screen, closes with ✕ and reopens from the pill', async ({ page, session }, info) => {
    await page.goto('/?nointro', { waitUntil: 'domcontentloaded' })
    const d = dialog(page)
    await expect(d).toBeVisible({ timeout: 15_000 })
    await expect(d.getByText('The startup hackathon is back')).toBeVisible()

    // photo loaded, card fully on screen, no sideways overflow
    const img = d.locator('img').first()
    await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth > 0), { timeout: 15_000 }).toBe(true)
    await page.waitForTimeout(700) // entrance animation
    const box = await d.boundingBox()
    const vp = page.viewportSize()
    expect(box.x).toBeGreaterThanOrEqual(-1)
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1)
    expect(box.y + Math.min(box.height, vp.height)).toBeLessThanOrEqual(vp.height + 1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    // tap targets >= 44 px
    for (const name of ['Close announcement', 'Get notified', 'See last edition']) {
      const b = await d.getByRole('button', { name }).boundingBox()
      expect(b.height, `${name} height`).toBeGreaterThanOrEqual(43.5)
    }
    await info.attach('announcement', { body: await page.screenshot(), contentType: 'image/png' })

    await d.getByRole('button', { name: 'Close announcement' }).click()
    await expect(d).toBeHidden()
    const pill = page.getByRole('button', { name: /Upcoming event: Only Founders/ })
    await expect(pill).toBeVisible()
    await pill.click()
    await expect(d).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(d).toBeHidden()

    // same session: a reload doesn't pop it up again, the pill is there instead
    await page.reload({ waitUntil: 'load' })
    await expect(pill).toBeVisible({ timeout: 15_000 })
    await page.waitForTimeout(1500)
    await expect(d).toHaveCount(0)

    expect(realErrors(session.pageErrors)).toEqual([])
    expect(realErrors(session.consoleErrors)).toEqual([])
  })

  test('"See last edition" opens the Only Founders event; "Get notified" goes to the query form', async ({ page, session }) => {
    await page.goto('/?nointro', { waitUntil: 'domcontentloaded' })
    await dialog(page).getByRole('button', { name: 'See last edition' }).click({ timeout: 15_000 })
    // the event modal has the same name; tell it apart by its Instructions block
    const ev = page.getByRole('dialog', { name: 'Only Founders' }).filter({ hasText: 'Instructions' })
    await expect(ev.getByRole('heading', { name: 'Only Founders' })).toBeVisible()
    await expect(page.locator('#announce-title')).toHaveCount(0) // the announcement has closed
    await ev.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(ev).toBeHidden()

    await page.getByRole('button', { name: /Upcoming event: Only Founders/ }).click()
    await dialog(page).getByRole('button', { name: 'Get notified' }).click()
    await expect(page.locator('#queries')).toBeInViewport({ timeout: 10_000 })
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('') // scroll lock released
    expect(realErrors(session.pageErrors)).toEqual([])
  })

  test('waits for the intro, then opens; backdrop tap closes it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible()
    await expect(dialog(page)).toHaveCount(0) // never on top of the intro
    await expect(page.locator('[aria-label="Loading Yuva VIT Chennai"]')).toHaveCount(0, { timeout: 15_000 })
    await expect(dialog(page)).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(700)
    // the backdrop must stay tappable above the card on every screen (phones: a bottom sheet)
    const top = (await dialog(page).boundingBox()).y
    expect(top, 'backdrop space above the card').toBeGreaterThanOrEqual(40)
    await page.mouse.click(8, top / 2)
    await expect(dialog(page)).toBeHidden()
  })
})
