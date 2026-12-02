import { expect, test } from '@playwright/test'

test.describe('theme', () => {
  test('renders the public Órbita palette and browser chrome', async ({ page }) => {
    await page.goto('/')

    const theme = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      const body = getComputedStyle(document.body)

      return {
        action: root.getPropertyValue('--action-primary').trim(),
        background: body.backgroundColor,
        canvas: root.getPropertyValue('--yu-bg-canvas').trim(),
        textPrimary: root.getPropertyValue('--text-primary').trim(),
        themeColors: Array.from(document.querySelectorAll('meta[name="theme-color"]'), (meta) =>
          meta.getAttribute('content')
        )
      }
    })

    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'yu-dark')
    await expect(page.getByTestId('theme-toggle')).toHaveCount(0)
    expect(theme).toEqual({
      action: '#b8c1ff',
      background: 'rgb(8, 9, 12)',
      canvas: '#08090c',
      textPrimary: '#f4f5f9',
      themeColors: ['#08090c']
    })
  })

  test('renders one animated Starfield Depth layer behind the home', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/pt')

    const layer = page.getByTestId('site-starfield')
    const canvas = layer.locator('canvas')
    await expect(layer).toHaveAttribute('aria-hidden', 'true')
    await expect(canvas).toHaveCount(1)
    await expect(canvas).toHaveCSS('pointer-events', 'none')
    await page.getByRole('link', { name: 'Ver Projetos', exact: true }).click({ trial: true })

    const isAnimated = await canvas.evaluate(async (node) => {
      if (!(node instanceof HTMLCanvasElement)) return false

      const before = node.toDataURL()
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
      return node.toDataURL() !== before
    })
    expect(isAnimated).toBe(true)
  })

  test('keeps the Starfield visible and still with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    const canvas = page.getByTestId('site-starfield').locator('canvas')
    await expect(canvas).toBeVisible()
    const isStill = await canvas.evaluate(async (node) => {
      if (!(node instanceof HTMLCanvasElement)) return false

      const before = node.toDataURL()
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
      return node.toDataURL() === before
    })
    expect(isStill).toBe(true)
  })

  for (const prefix of ['', '/pt']) {
    test(`keeps the blog index animated but article pages still (${prefix || 'default'})`, async ({
      page
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      const blogPath = `${prefix}/blog`
      const starfield = page.getByTestId('site-starfield')

      await page.goto(blogPath)
      await expect(starfield.locator('canvas')).toBeVisible()

      const post = page.locator(`main a[href^="${blogPath}/"]:visible`).first()
      await expect(post).toBeVisible()
      const articlePath = await post.getAttribute('href')
      expect(articlePath).toBeTruthy()

      await post.click()
      await expect(page).toHaveURL((url) => url.pathname === articlePath, { timeout: 30_000 })
      await expect(page.locator('article')).toBeVisible()
      await expect(starfield).toHaveCount(0)
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(8, 9, 12)')

      await page.reload()
      await expect(page.locator('article')).toBeVisible()
      await expect(starfield).toHaveCount(0)

      await page.goBack()
      await expect(page).toHaveURL((url) => url.pathname === blogPath)
      await expect(starfield.locator('canvas')).toBeVisible()
    })
  }
})
