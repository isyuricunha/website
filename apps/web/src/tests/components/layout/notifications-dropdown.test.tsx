import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from '@isyuricunha/i18n/client'
import messages from '@isyuricunha/i18n/messages/en.json'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import NotificationsDropdown from '@/components/layout/notifications-dropdown'

const { setIsSignInOpenMock } = vi.hoisted(() => {
  return {
    setIsSignInOpenMock: vi.fn()
  }
})

const recorded = vi.hoisted(() => ({
  queryOptionsCalls: [] as Array<{ marker: number; input: unknown; opts: unknown }>,
  querySeen: [] as unknown[],
  mutationOpts: [] as Array<{ marker: number; opts: unknown }>,
  mutationSeen: [] as unknown[],
  invalidate: vi.fn()
}))

vi.mock('@/lib/auth-client', () => {
  return {
    useSession: () => ({ data: null, isPending: false })
  }
})

vi.mock('@/store/dialogs', () => {
  return {
    useDialogsStore: () => ({ setIsSignInOpen: setIsSignInOpenMock })
  }
})

vi.mock('@/trpc/react', () => {
  return {
    useTRPC: () => ({
      communication: {
        getNotifications: {
          queryOptions: (input: unknown, opts: unknown) => {
            const result = { marker: recorded.queryOptionsCalls.length, input, opts }
            recorded.queryOptionsCalls.push(result)
            return result
          },
          pathFilter: () => ({ path: ['communication', 'getNotifications'] })
        },
        markNotificationRead: {
          mutationOptions: (opts: unknown) => {
            const result = { marker: recorded.mutationOpts.length, opts }
            recorded.mutationOpts.push(result)
            return result
          }
        },
        markAllNotificationsRead: {
          mutationOptions: (opts: unknown) => {
            const result = { marker: recorded.mutationOpts.length, opts }
            recorded.mutationOpts.push(result)
            return result
          }
        }
      }
    })
  }
})

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>()
  return {
    ...actual,
    useQuery: (options: unknown) => {
      // eslint-disable-next-line @eslint-react/globals -- test spy recording hook arguments during render; reset in beforeEach
      recorded.querySeen.push(options)
      return { data: undefined }
    },
    useMutation: (options: unknown) => {
      // eslint-disable-next-line @eslint-react/globals -- test spy recording hook arguments during render; reset in beforeEach
      recorded.mutationSeen.push(options)
      return { mutate: vi.fn(), isPending: false }
    },
    useQueryClient: () => ({ invalidateQueries: recorded.invalidate })
  }
})

describe('<NotificationsDropdown />', () => {
  beforeEach(() => {
    recorded.queryOptionsCalls.length = 0
    recorded.querySeen.length = 0
    recorded.mutationOpts.length = 0
    recorded.mutationSeen.length = 0
    recorded.invalidate.mockClear()
    setIsSignInOpenMock.mockClear()
  })

  it('should not open sign-in dialog on bell click when logged out', async () => {
    render(
      <NextIntlClientProvider locale='en' messages={messages}>
        <NotificationsDropdown />
      </NextIntlClientProvider>
    )

    const trigger = screen.getByRole('button', { name: 'Open notifications' })

    fireEvent.pointerDown(trigger)

    expect(setIsSignInOpenMock).not.toHaveBeenCalled()

    expect(await screen.findByText('Sign in to view your notifications.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('requests both notification lists gated on the session and builds both mutations', async () => {
    render(
      <NextIntlClientProvider locale='en' messages={messages}>
        <NotificationsDropdown />
      </NextIntlClientProvider>
    )

    // The pinned options prove the component still feeds the TanStack hooks
    // the right inputs and disables the queries while logged out. The identity
    // checks prove the hooks receive the factory output untouched, so a later
    // override of enabled or another input cannot slip through.
    expect(recorded.queryOptionsCalls).toHaveLength(2)
    expect(recorded.queryOptionsCalls.map((call) => call.input)).toEqual([
      { unreadOnly: true, limit: 1, offset: 0 },
      { unreadOnly: false, limit: 10, offset: 0 }
    ])
    for (const call of recorded.queryOptionsCalls) {
      expect(call.opts).toEqual({
        enabled: false,
        staleTime: 20_000,
        refetchOnWindowFocus: false
      })
    }
    expect(recorded.querySeen).toHaveLength(2)
    expect(recorded.querySeen.at(0)).toBe(recorded.queryOptionsCalls.at(0))
    expect(recorded.querySeen.at(1)).toBe(recorded.queryOptionsCalls.at(1))

    expect(recorded.mutationOpts).toHaveLength(2)
    expect(recorded.mutationSeen).toHaveLength(2)
    expect(recorded.mutationSeen.at(0)).toBe(recorded.mutationOpts.at(0))
    expect(recorded.mutationSeen.at(1)).toBe(recorded.mutationOpts.at(1))
    expect(recorded.invalidate).not.toHaveBeenCalled()
  })
})
