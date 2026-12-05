'use client'

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useTranslations } from '@isyuricunha/i18n/client'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { getSingletonHighlighterCore } from 'shiki'
import { createOnigurumaEngine } from 'shiki/engine/oniguruma'
import githubLightDefault from 'shiki/themes/github-light-default.mjs'

import { useCommentsContext } from '@/contexts/comments'
import { useCommentParams } from '@/hooks/use-comment-params'
import { YU_DARK_SHIKI_THEME } from '@/lib/yu-dark-shiki-theme'
import { useHighlighterStore } from '@/store/highlighter'
import { useTRPC } from '@/trpc/react'

import Comment from './comment'
import CommentLoader from './comment-loader'
import CommentHeader from './comments-header'

const CommentsList = () => {
  const api = useTRPC()
  const { slug, sort } = useCommentsContext()
  const [params] = useCommentParams()
  const t = useTranslations()
  const { highlighter, setHighlighter } = useHighlighterStore()

  const { status, data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery(
    api.comments.getInfiniteComments.infiniteQueryOptions(
      {
        slug,
        sort,
        highlightedCommentId: params.comment ?? undefined
      },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        placeholderData: keepPreviousData
      }
    )
  )

  const { ref, inView } = useInView()

  useEffect(() => {
    if (inView && hasNextPage) fetchNextPage()
  }, [fetchNextPage, hasNextPage, inView])

  useEffect(() => {
    if (highlighter) return

    let cancelled = false

    const loadHighlighter = async () => {
      const instance = await getSingletonHighlighterCore({
        themes: [githubLightDefault, YU_DARK_SHIKI_THEME],
        engine: createOnigurumaEngine(import('shiki/wasm'))
      })
      if (cancelled) return
      setHighlighter(instance)
    }

    void loadHighlighter()

    return () => {
      cancelled = true
    }
  }, [highlighter, setHighlighter])

  const isSuccess = status === 'success'
  const isError = status === 'error'
  const isLoading = status === 'pending' || isFetchingNextPage
  const noComments = status === 'success' && data.pages[0]?.comments.length === 0

  return (
    <>
      <CommentHeader />
      <div className='space-y-8 py-2'>
        {isSuccess
          ? data.pages.map((page) =>
              page.comments.map((comment) => <Comment key={comment.id} comment={comment} />)
            )
          : null}
        {noComments ? (
          <div className='flex min-h-20 items-center justify-center'>
            <p className='text-muted-foreground text-sm'>{t('blog.comments.no-comments')}</p>
          </div>
        ) : null}
        {isError ? (
          <div className='flex min-h-20 items-center justify-center'>
            <p className='text-muted-foreground text-sm'>
              {t('blog.comments.failed-to-load-comments')}
            </p>
          </div>
        ) : null}
        {isLoading ? <CommentLoader /> : null}
        <span ref={ref} className='invisible' />
      </div>
    </>
  )
}

export default CommentsList
