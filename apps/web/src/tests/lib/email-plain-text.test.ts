import { render as renderEmail, toPlainText } from '@react-email/render'
import { AccountDeletion } from '@isyuricunha/emails'
import { describe, expect, it } from 'vitest'

describe('plain-text email rendering', () => {
  it('converts structured HTML with entities, lists and links without losing content', () => {
    const html =
      '<h1>Welcome</h1><p>Thank you &amp; goodbye.</p><ul><li>One</li><li>Two</li></ul>' +
      '<p><a href="https://example.test/confirm">Confirm</a></p>'

    expect(toPlainText(html)).toBe(
      'WELCOME\n\nThank you & goodbye.\n\n * One\n * Two\n\nConfirm https://example.test/confirm'
    )
  })

  it.each([
    ['en', 'Confirm account deletion'],
    ['pt', 'Confirmar exclusão da conta']
  ] as const)('renders the %s account email as plain text', async (locale, heading) => {
    const confirmationUrl = 'https://example.test/confirm?flow=account&locale=' + locale
    const view = await renderEmail(AccountDeletion({ name: 'Alex', confirmationUrl, locale }), {
      plainText: true
    })

    expect(view.toLowerCase()).toContain(heading.toLowerCase())
    expect(view).toContain(confirmationUrl)
    expect(view).not.toContain('<a ')
  })
})
