import { expect, test } from '@playwright/test'

import { a11y } from '../utils/a11y'
import { scrollToBottom } from '../utils/scroll-to-bottom'

test.describe('homepage', () => {
  test('should not have any automatically detectable accessibility issues', async ({ page }) => {
    await page.goto('/')
    await scrollToBottom(page)

    await a11y({ page })
  })

  test('switches scenes by keyboard, preserves history and opens the localized project', async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/pt')
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toHaveText('Yuri Cunha')
    await page.getByRole('link', { name: 'Ver Projetos', exact: true }).click()
    await expect(heading).toHaveText('YuPomo')
    await expect(page.getByRole('link', { name: 'Conhecer YuPomo' })).toHaveAttribute(
      'href',
      '/pt/projects/yupomo'
    )
    await page.getByRole('button', { name: /YuPomo/ }).press('ArrowRight')
    await expect(heading).toHaveText('Gitflect')
    await expect(page.getByRole('button', { name: 'Retomar animação' })).toBeEnabled()
    await page.goBack()
    await expect(heading).toHaveText('YuPomo')
    await page.getByRole('link', { name: 'Conhecer YuPomo' }).click()
    await expect(page).toHaveURL(/\/pt\/projects\/yupomo$/)
    await expect(page.getByRole('heading', { name: 'YuPomo', exact: true })).toBeVisible()
  })
})
