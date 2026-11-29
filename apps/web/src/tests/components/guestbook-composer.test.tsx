import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import GuestbookComposer from '@/app/[locale]/(main)/guestbook/guestbook-composer'

const state = vi.hoisted(() => ({
  session: null as { user: { id: string } } | null,
  pending: false
}))

vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: state.session, isPending: state.pending })
}))
vi.mock('@/app/[locale]/(main)/guestbook/message-box', () => ({
  default: ({ user }: { user: { id: string } }) => <div>Composer {user.id}</div>
}))
vi.mock('@/app/[locale]/(main)/guestbook/sign-in', () => ({
  default: () => <button type='button'>Sign in</button>
}))
vi.mock('@isyuricunha/ui', () => ({
  Skeleton: () => <div data-testid='session-loading' />
}))

describe('GuestbookComposer', () => {
  it('keeps authentication-specific content out of the pending shell', () => {
    state.pending = true
    state.session = null
    const { rerender } = render(<GuestbookComposer />)
    expect(screen.getByTestId('session-loading')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument()
    state.pending = false
    rerender(<GuestbookComposer />)
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    state.session = { user: { id: 'viewer' } }
    rerender(<GuestbookComposer />)
    expect(screen.getByText('Composer viewer')).toBeInTheDocument()
    state.session = null
    rerender(<GuestbookComposer />)
    expect(screen.queryByText('Composer viewer')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })
})
