import { expect, test } from '@playwright/test'

const mobileViewport = { width: 375, height: 812 }

const expectNoPageOverflow = async (page: import('@playwright/test').Page) => {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
      )
    )
    .toBe(true)
}

test.describe('public responsive and localized routes', () => {
  test('keeps the Portuguese home hero text inside the mobile column', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/pt')

    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const textFits = await heading.evaluate((node) => {
      const section = node.closest('section')
      if (!section) return false

      const column = section.getBoundingClientRect()
      return [...section.querySelectorAll('h1, p, .code-block')].every((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        return [...range.getClientRects()].every(
          (rect) => rect.left >= column.left - 1 && rect.right <= column.right + 1
        )
      })
    })

    expect(textFits).toBe(true)
  })

  test('localizes the Portuguese blog RSS link exactly once', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/pt/blog')

    await expect(page.getByRole('link', { name: /RSS/i })).toHaveAttribute('href', '/pt/rss.xml')
  })

  test('keeps blog pagination within the mobile viewport', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/blog')

    await expect(page.locator('main')).toBeVisible()
    await expectNoPageOverflow(page)
  })

  test('keeps the music grids within the mobile viewport', async ({ page }) => {
    for (const width of [320, 375, 390]) {
      await page.setViewportSize({ width, height: mobileViewport.height })
      await page.goto('/pt/music')

      await expect(page.getByRole('heading', { name: 'Música', level: 1 })).toBeVisible()
      await expectNoPageOverflow(page)
    }
  })

  test('renders the Portuguese 404 in Portuguese without mobile overflow', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/pt/this-page-does-not-exist')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Nenhuma página por aqui hoje!'
    )
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Mapa do Site' })
    ).toHaveAttribute('href', '/pt/sitemap')
    await expectNoPageOverflow(page)
  })
})
