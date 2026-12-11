'use client'
import NumberFlow, { continuous } from '@number-flow/react'
import { useTranslations } from '@isyuricunha/i18n/client'
import { BlurImage, Skeleton } from '@isyuricunha/ui'
import { useEffect, useRef } from 'react'

import ImageZoom from '@/components/image-zoom'
import Link from '@/components/link'
import SocialShare from '@/components/social-share'
import { BlogCoverImage } from '@/components/ui/optimized-image'
import { usePostContext } from '@/contexts/post'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { useTRPC } from '@/trpc/react'
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query'

const Header = () => {
  const api = useTRPC()
  const { date, title, slug } = usePostContext()
  const formattedDate = useFormattedDate(date)
  const queryClient = useQueryClient()
  const t = useTranslations()

  const share_hashtags = t('blog.share.hashtags')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)

  const incrementMutation = useMutation(
    api.views.increment.mutationOptions({
      onSettled: () => queryClient.invalidateQueries(api.views.get.pathFilter())
    })
  )

  const viewsCountQuery = useQuery(
    api.views.get.queryOptions({
      slug
    })
  )

  const commentsCountQuery = useQuery(
    api.comments.getTotalCommentsCount.queryOptions({
      slug
    })
  )

  const incrementedRef = useRef(false)

  useEffect(() => {
    if (incrementedRef.current) {
      return
    }

    incrementMutation.mutate({ slug })
    incrementedRef.current = true
  }, [incrementMutation, slug])

  return (
    <div className='orbita-detail space-y-12 py-10 sm:py-14'>
      <div className='space-y-12 sm:px-8'>
        <h1 className='max-w-4xl text-[clamp(32px,4vw,52px)] font-normal tracking-tighter text-balance'>
          {title}
        </h1>
        <div className='grid grid-cols-2 gap-6 border-y border-[var(--border-faint)] py-6 text-sm md:grid-cols-4'>
          <div className='space-y-1'>
            <div className='label-mono'>{t('blog.header.written-by')}</div>
            <Link href='https://github.com/isyuricunha' className='flex items-center gap-2'>
              <BlurImage
                src='/images/avatar.png'
                className='rounded-full'
                width={24}
                height={24}
                alt={t('metadata.site-title')}
              />
              {t('metadata.site-title')}
            </Link>
          </div>
          <div className='space-y-1'>
            <div className='label-mono'>{t('blog.header.published-on')}</div>
            <div>{formattedDate}</div>
          </div>
          <div className='space-y-1'>
            <div className='label-mono'>{t('blog.header.views')}</div>
            {viewsCountQuery.status === 'pending' ? <Skeleton className='h-4 w-14' /> : null}
            {viewsCountQuery.status === 'error' ? t('common.error') : null}
            {viewsCountQuery.status === 'success' ? (
              <NumberFlow willChange plugins={[continuous]} value={viewsCountQuery.data.views} />
            ) : null}
          </div>
          <div className='space-y-1'>
            <div className='label-mono'>{t('blog.header.comments')}</div>
            {commentsCountQuery.status === 'pending' ? <Skeleton className='h-4 w-14' /> : null}
            {commentsCountQuery.status === 'error' ? t('common.error') : null}
            {commentsCountQuery.status === 'success' ? (
              <NumberFlow
                willChange
                plugins={[continuous]}
                value={commentsCountQuery.data.comments}
              />
            ) : null}
          </div>
        </div>

        <div>
          <SocialShare
            title={title}
            url={`/blog/${slug}`}
            description={t('blog.share.description', {
              title,
              site: t('metadata.site-title')
            })}
            hashtags={share_hashtags}
          />
        </div>
      </div>
      <ImageZoom
        zoomImg={{
          src: `/images/blog/${slug}/cover.png`,
          alt: title
        }}
      >
        <BlogCoverImage slug={slug} title={title} priority />
      </ImageZoom>
    </div>
  )
}

export default Header
