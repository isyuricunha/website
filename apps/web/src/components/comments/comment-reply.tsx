'use client'
import type { GetInfiniteCommentsInput } from '@/trpc/routers/comments'

import { useTranslations } from '@isyuricunha/i18n/client'
import { Button, toast } from '@isyuricunha/ui'
import { useState } from 'react'

import { useCommentContext } from '@/contexts/comment'
import { useCommentsContext } from '@/contexts/comments'
import { useSession } from '@/lib/auth-client'
import { useTRPC } from '@/trpc/react'

import CommentEditor from './comment-editor'
import UnauthorizedOverlay from './unauthorized-overlay'
import { useQueryClient, useMutation } from '@tanstack/react-query'

const CommentReply = () => {
  const api = useTRPC()
  const [content, setContent] = useState('')
  const { comment, setIsReplying } = useCommentContext()
  const { data: session } = useSession()
  const { slug, sort } = useCommentsContext()
  const queryClient = useQueryClient()
  const t = useTranslations()

  const queryKey: GetInfiniteCommentsInput = {
    slug,
    sort
  }

  const commentsMutation = useMutation(
    api.comments.post.mutationOptions({
      onMutate: async () => {
        await queryClient.cancelQueries(
          api.comments.getInfiniteComments.infiniteQueryFilter(queryKey)
        )

        const previousData = queryClient.getQueryData(
          api.comments.getInfiniteComments.infiniteQueryKey(queryKey)
        )

        queryClient.setQueryData(
          api.comments.getInfiniteComments.infiniteQueryKey(queryKey),
          (oldData) => {
            if (!oldData) {
              return {
                pages: [],
                pageParams: []
              }
            }

            return {
              ...oldData,
              pages: oldData.pages.map((page) => {
                return {
                  ...page,
                  comments: page.comments.map((c) => {
                    if (c.id === comment.id) {
                      return {
                        ...c,
                        replies: c.replies + 1
                      }
                    }

                    return c
                  })
                }
              })
            }
          }
        )

        return { previousData }
      },
      onSuccess: () => setIsReplying(false),
      onError: (error, _, ctx) => {
        if (ctx?.previousData) {
          queryClient.setQueryData(
            api.comments.getInfiniteComments.infiniteQueryKey(queryKey),
            ctx.previousData
          )
        }
        toast.error(error.message)
      },
      onSettled: () => queryClient.invalidateQueries(api.comments.pathFilter())
    })
  )

  const submitCommentReply = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault()

    if (!content) {
      toast.error(t('blog.comments.reply-cannot-be-empty'))

      return
    }

    commentsMutation.mutate({
      slug,
      content,
      parentId: comment.id,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    })
  }

  const isAuthenticated = session !== null
  const disabled = !isAuthenticated || commentsMutation.isPending

  return (
    <form onSubmit={submitCommentReply}>
      <div className='relative'>
        <CommentEditor
          onChange={(e) => {
            setContent(e.target.value)
          }}
          onModEnter={submitCommentReply}
          onEscape={() => setIsReplying(false)}
          label={t('blog.comments.reply-label')}
          placeholder={t('blog.comments.reply-to-comment')}
          disabled={disabled}
          focusOnMount
        />
        {isAuthenticated ? null : <UnauthorizedOverlay />}
      </div>
      <div className='mt-2 space-x-1'>
        <Button
          variant='secondary'
          className='h-8 px-2 text-xs font-medium'
          type='submit'
          disabled={disabled || !content}
          aria-disabled={disabled || !content}
        >
          {t('blog.comments.reply')}
        </Button>
        <Button
          variant='secondary'
          className='h-8 px-2 text-xs font-medium'
          onClick={() => setIsReplying(false)}
        >
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  )
}

export default CommentReply
