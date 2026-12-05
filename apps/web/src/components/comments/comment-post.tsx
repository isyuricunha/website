'use client'
import { useTranslations } from '@isyuricunha/i18n/client'
import { Button, toast } from '@isyuricunha/ui'
import { SendIcon } from 'lucide-react'
import { useSyncExternalStore, useState } from 'react'

import { useCommentsContext } from '@/contexts/comments'
import { useSession } from '@/lib/auth-client'
import { useTRPC } from '@/trpc/react'

import CommentEditor from './comment-editor'
import UnauthorizedOverlay from './unauthorized-overlay'
import { useQueryClient, useMutation } from '@tanstack/react-query'

function noopUnsubscribe() {
  return
}
const subscribeToMount = () => noopUnsubscribe
const getClientMountedSnapshot = () => true
const getServerMountedSnapshot = () => false

const CommentPost = () => {
  const api = useTRPC()
  const { slug } = useCommentsContext()
  const [content, setContent] = useState('')
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  )
  const { data: session, isPending } = useSession()
  const queryClient = useQueryClient()
  const t = useTranslations()

  const commentsMutation = useMutation(
    api.comments.post.mutationOptions({
      onSuccess: () => {
        setContent('')
        toast.success(t('blog.comments.comment-posted'))
      },
      onError: (error) => toast.error(error.message),
      onSettled: () => queryClient.invalidateQueries(api.comments.pathFilter())
    })
  )

  const submitComment = () => {
    if (!content) {
      toast.error(t('blog.comments.comment-cannot-be-empty'))

      return
    }

    commentsMutation.mutate({
      slug,
      content: content,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    })
  }

  if (isPending || !isMounted) return null

  const disabled = session === null || commentsMutation.isPending

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submitComment()
      }}
    >
      <div className='relative'>
        <CommentEditor
          value={content}
          onChange={(e) => {
            setContent(e.target.value)
          }}
          onModEnter={submitComment}
          label={t('blog.comments.comment-label')}
          placeholder={t('blog.comments.placeholder')}
          disabled={disabled}
        />
        <Button
          variant='ghost'
          size='icon'
          className='absolute right-2 bottom-1.5 size-7'
          type='submit'
          disabled={disabled || !content}
          aria-label={t('blog.comments.send-comment')}
          aria-disabled={disabled || !content}
        >
          <SendIcon aria-hidden='true' className='size-4' />
        </Button>
        {session === null ? <UnauthorizedOverlay /> : null}
      </div>
    </form>
  )
}

export default CommentPost
