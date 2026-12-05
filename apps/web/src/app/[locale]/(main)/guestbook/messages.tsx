'use client'

import type { GetInfiniteMessagesOutput } from '@/trpc/routers/guestbook'

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useTranslations } from '@isyuricunha/i18n/client'
import { Avatar, AvatarFallback, AvatarImage, Skeleton } from '@isyuricunha/ui'
import { MessageCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo } from 'react'
import { useInView } from 'react-intersection-observer'

import { type MessageContext, MessageProvider } from '@/contexts/message'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { useSession } from '@/lib/auth-client'
import { useTRPC } from '@/trpc/react'

import Link from '@/components/link'
import UserName from '@/components/user/user-name'

import DeleteButton from './delete-button'
import MessagesLoader from './messages-loader'

type UpdatedDateProps = {
  date: Date
}

type MessageProps = {
  message: GetInfiniteMessagesOutput['messages'][number]
  viewerId?: string
}

const UpdatedDate = (props: UpdatedDateProps) => {
  const { date } = props
  const formattedDate = useFormattedDate(date, {
    formatOptions: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }
  })

  if (!formattedDate) return <Skeleton className='h-4 w-24 rounded-md' />

  return <div className='text-muted-foreground text-xs'>{formattedDate}</div>
}

const Messages = () => {
  const api = useTRPC()
  const { status, data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery(
    api.guestbook.getInfiniteMessages.infiniteQueryOptions(
      {},
      {
        // tRPC 11.18 regression: without an explicit initialCursor the first
        // page never resolves for cursor-style endpoints, leaving the guestbook
        // stuck on an eternal pending state. null mirrors the router's
        // undefined start-of-cursor convention while satisfying the new types.
        initialCursor: null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        placeholderData: keepPreviousData
      }
    )
  )
  const t = useTranslations()

  const { data: session } = useSession()
  const { ref, inView } = useInView()

  useEffect(() => {
    if (inView && hasNextPage) fetchNextPage()
  }, [fetchNextPage, hasNextPage, inView])

  const isSuccess = status === 'success'
  const isError = status === 'error'
  const isLoading = status === 'pending' || isFetchingNextPage
  const noMessages = status === 'success' && data.pages[0]?.messages.length === 0

  return (
    <div className='flex flex-col gap-6' data-testid='guestbook-messages-list'>
      {isSuccess
        ? data.pages.map((page, pageIndex) =>
            page.messages.map((message, messageIndex) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: (pageIndex * page.messages.length + messageIndex) * 0.05,
                  duration: 0.4
                }}
              >
                <Message message={message} viewerId={session?.user.id} />
              </motion.div>
            ))
          )
        : null}
      {noMessages ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className='flex min-h-32 flex-col items-center justify-center space-y-3 rounded-lg border border-dashed border-[var(--border-default)] p-8'
        >
          <MessageCircle className='text-muted-foreground/50 h-8 w-8' />
          <p className='text-muted-foreground text-center'>{t('guestbook.no-messages')}</p>
          <p className='text-muted-foreground/75 text-center text-sm'>{t('guestbook.empty-cta')}</p>
        </motion.div>
      ) : null}
      {isError ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='border-destructive/20 bg-destructive/5 flex min-h-24 items-center justify-center rounded-lg border p-4'
        >
          <p className='text-destructive text-sm'>{t('guestbook.failed-to-load-messages')}</p>
        </motion.div>
      ) : null}
      {isLoading ? <MessagesLoader /> : null}
      <span ref={ref} className='invisible' />
    </div>
  )
}

const Message = (props: MessageProps) => {
  const { message, viewerId } = props

  const { id, user, updatedAt, body } = message
  const { name, image, id: userId, username, nameColor, nameEffect } = user

  const context = useMemo<MessageContext>(
    () => ({
      message
    }),
    [message]
  )

  const isAuthor = viewerId === userId

  return (
    <MessageProvider value={context}>
      <div
        className='group bg-bg-surface shadow-feature-card hover:bg-bg-hover relative rounded-lg border border-[var(--border-subtle)] p-6 transition-colors duration-150'
        id={`message-${id}`}
      >
        <div className='relative z-10'>
          <div className='mb-4 flex items-start gap-4'>
            <div className='relative'>
              <Avatar className='h-12 w-12'>
                <AvatarImage src={image} alt={name} />
                <AvatarFallback className='text-accent-earth-text bg-[var(--accent-dim)] font-medium'>
                  {name?.charAt(0)?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              {/* Online indicator (optional enhancement) */}
              <div className='border-bg-base bg-accent-earth absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border' />
            </div>

            <div className='min-w-0 flex-1'>
              <div className='flex items-center justify-between'>
                <div className='flex flex-col gap-1'>
                  <Link href={`/u/${username ?? userId}`} className='hover:underline'>
                    <h4 className='text-foreground truncate'>
                      <UserName name={name} color={nameColor} effect={nameEffect} />
                    </h4>
                  </Link>
                  <UpdatedDate date={updatedAt} />
                </div>
                {isAuthor && (
                  <div className='opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
                    <DeleteButton />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='prose prose-sm text-muted-foreground max-w-none leading-relaxed wrap-break-word'>
            {body}
          </div>
        </div>
      </div>
    </MessageProvider>
  )
}

export default Messages
