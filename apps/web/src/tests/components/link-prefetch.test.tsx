import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import Link from '@/components/link'

vi.mock('@isyuricunha/i18n/routing', () => ({
  Link: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch: boolean | null }) => (
    <a {...props} data-prefetch={String(prefetch)} />
  )
}))

describe('localized link prefetch policy', () => {
  it('does not speculate on internal routes by default', () => {
    render(<Link href='/blog/example'>Article</Link>)
    const anchor = screen.getByRole('link', { name: 'Article' })
    expect(anchor).toHaveAttribute('href', '/blog/example')
    expect(anchor).toHaveAttribute('data-prefetch', 'false')
  })

  it('allows a deliberate opt-in', () => {
    render(
      <Link href='/blog' prefetch>
        Blog
      </Link>
    )
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('data-prefetch', 'true')
  })

  it('never passes prefetch to external native anchors', () => {
    render(
      <Link href='https://example.com' prefetch>
        External
      </Link>
    )
    const anchor = screen.getByRole('link', { name: 'External' })
    expect(anchor).not.toHaveAttribute('data-prefetch')
    expect(anchor).not.toHaveAttribute('prefetch')
    expect(anchor).toHaveAttribute('target', '_blank')
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
