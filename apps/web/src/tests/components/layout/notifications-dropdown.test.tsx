import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from '@isyuricunha/i18n/client'
import messages from '@isyuricunha/i18n/messages/en.json'
import { describe, expect, it, vi } from 'vitest'

import NotificationsDropdown from '@/components/layout/notifications-dropdown'

const { setIsSignInOpenMock, notificationQueryMock, sessionMock } = vi.hoisted(() => {
  return {
    setIsSignInOpenMock: vi.fn(),
    notificationQueryMock: vi.fn(),
    sessionMock: vi.fn()
  }
})

vi.mock('@/lib/auth-client', () => {
  return {
    useSession: sessionMock
  }
})

vi.mock('@/store/dialogs', () => {
  return {
    useDialogsStore: () => ({ setIsSignInOpen: setIsSignInOpenMock })
  }
})

vi.mock('@/trpc/react', () => {
  return {
    api: {
      useUtils: () => ({ communication: { getNotifications: { invalidate: vi.fn() } } }),
      communication: {
        getNotifications: {
          useQuery: notificationQueryMock
        },
        markNotificationRead: {
          useMutation: () => ({ mutate: vi.fn() })
        },
        markAllNotificationsRead: {
          useMutation: () => ({ mutate: vi.fn(), isPending: false })
        }
      }
    }
  }
})

describe('<NotificationsDropdown />', () => {
  it('should not open sign-in dialog on bell click when logged out', async () => {
    sessionMock.mockReturnValue({ data: null, isPending: false })
    notificationQueryMock.mockReturnValue({ data: undefined })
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

  it('uses one authenticated query for the unread badge and dropdown', () => {
    sessionMock.mockReturnValue({ data: { user: { id: 'user-1' } }, isPending: false })
    notificationQueryMock.mockClear()
    notificationQueryMock.mockReturnValue({ data: { notifications: [], total: 7, unreadCount: 3 } })

    render(
      <NextIntlClientProvider locale='en' messages={messages}>
        <NotificationsDropdown />
      </NextIntlClientProvider>
    )

    expect(screen.getByText('3')).toBeInTheDocument()
    expect(notificationQueryMock).toHaveBeenCalledTimes(1)
    expect(notificationQueryMock).toHaveBeenCalledWith(
      { unreadOnly: false, limit: 10, offset: 0 },
      expect.objectContaining({ enabled: true })
    )
  })
})
