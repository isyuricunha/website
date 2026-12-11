'use client'
/**
Inspired by: https://framer.university/resources/like-button-component
*/
import NumberFlow, { continuous } from '@number-flow/react'
import { useTranslations } from '@isyuricunha/i18n/client'
import { Separator, toast } from '@isyuricunha/ui'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

import { useTRPC } from '@/trpc/react'
import { useQueryClient, useQuery, useMutation } from '@tanstack/react-query'

type LikeButtonProps = {
  slug: string
}

const LikeButton = (props: LikeButtonProps) => {
  const api = useTRPC()
  const { slug } = props
  const [cacheCount, setCacheCount] = useState(0)
  const queryClient = useQueryClient()
  const t = useTranslations()

  const queryKey = { slug }

  const { status, data } = useQuery(api.likes.get.queryOptions(queryKey))
  const likesMutation = useMutation(
    api.likes.patch.mutationOptions({
      onMutate: async (newData) => {
        await queryClient.cancelQueries(api.likes.get.queryFilter(queryKey))

        const previousData = queryClient.getQueryData(api.likes.get.queryKey(queryKey))

        queryClient.setQueryData(api.likes.get.queryKey(queryKey), (old) => {
          if (!old) return old

          return {
            ...old,
            likes: old.likes + newData.value,
            currentUserLikes: old.currentUserLikes + newData.value
          }
        })

        return { previousData }
      },
      onError: (_, __, ctx) => {
        if (ctx?.previousData) {
          queryClient.setQueryData(api.likes.get.queryKey(queryKey), ctx.previousData)
        }
      },
      onSettled: () => queryClient.invalidateQueries(api.likes.get.pathFilter())
    })
  )

  const onLikeSaving = useDebouncedCallback((value: number) => {
    likesMutation.mutate({ slug, value })
    setCacheCount(0)
  }, 1000)

  const handleLikeButtonClick = () => {
    if (status === 'pending' || !data) return
    if (data.currentUserLikes + cacheCount >= 3) {
      toast.error(t('blog.like-limit-reached'))
      return
    }

    const value = cacheCount === 3 ? cacheCount : cacheCount + 1
    setCacheCount(value)

    return onLikeSaving(value)
  }

  return (
    <div className='mt-12 flex justify-center'>
      <motion.button
        className='bg-bg-surface text-text-primary hover:bg-bg-hover flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-lg transition-colors'
        onClick={handleLikeButtonClick}
        aria-label={t('blog.like-this-post')}
        whileTap={{ scale: 0.96 }}
        type='button'
      >
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='28'
          height='28'
          viewBox='0 0 24 24'
          strokeWidth='2'
          stroke='currentColor'
          className='text-accent-earth-text relative overflow-hidden'
          fill='none'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <defs>
            <clipPath id='clip-path'>
              <path d='M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572' />
            </clipPath>
          </defs>
          <path d='M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572' />
          <g clipPath='url(#clip-path)'>
            <motion.rect
              x='0'
              y='0'
              width='24'
              height='24'
              fill='currentColor'
              initial={{
                y: '100%'
              }}
              animate={{
                y: data ? `${100 - (data.currentUserLikes + cacheCount) * 33}%` : '100%'
              }}
            />
          </g>
        </svg>
        {t('blog.like')}
        <Separator orientation='vertical' className='bg-border' />
        {status === 'pending' ? <div>--</div> : null}
        {status === 'error' ? <div>{t('common.error')}</div> : null}
        {status === 'success' ? (
          <NumberFlow willChange plugins={[continuous]} value={data.likes + cacheCount} />
        ) : null}
      </motion.button>
    </div>
  )
}

export default LikeButton
