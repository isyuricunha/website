'use client'
import type { Post } from 'content-collections'

import { useTranslations } from '@isyuricunha/i18n/client'
import { Badge, Skeleton } from '@isyuricunha/ui'
import { Star } from 'lucide-react'

import { useFormattedDate } from '@/hooks/use-formatted-date'
import { useTRPC } from '@/trpc/react'

import Link from './link'
import { useQuery } from '@tanstack/react-query'

type PostCardsProps = {
  posts: Post[]
}

type PostCardProps = Post & {
  stats?: { views: number; likes: number }
  statsStatus: 'pending' | 'error' | 'success'
}

const PostCards = (props: PostCardsProps) => {
  const api = useTRPC()
  const { posts } = props
  const statsQuery = useQuery(
    api.postStats.getBatch.queryOptions(
      { slugs: posts.map((post) => post.slug) },
      { enabled: posts.length > 0, staleTime: 60_000 }
    )
  )

  return (
    <div className='orbita-archive'>
      {posts.map((post) => (
        <PostCard
          key={post.slug}
          {...post}
          stats={statsQuery.data?.[post.slug]}
          statsStatus={statsQuery.status}
        />
      ))}
    </div>
  )
}

const PostCard = (props: PostCardProps) => {
  const { slug, title, summary, date, featured, stats, statsStatus } = props
  const formattedDate = useFormattedDate(date)
  const t = useTranslations()

  return (
    <Link
      href={`/blog/${slug}`}
      className='orbita-post focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
    >
      <time dateTime={date} className='orbita-post-meta'>
        {formattedDate}
      </time>
      <div className='orbita-post-copy min-w-0 space-y-2'>
        <h3>{title}</h3>
        <p className='line-clamp-2 text-sm'>{summary}</p>
        {featured ? (
          <Badge
            variant='secondary'
            className='text-accent-earth-text border-[var(--accent-border)] bg-[var(--accent-dim)]'
          >
            <Star className='mr-1 size-3' />
            {t('component.filtered-posts.featured')}
          </Badge>
        ) : null}
      </div>
      <div className='orbita-post-meta text-end'>
        {stats ? (
          <>
            <div>{t('common.likes', { count: stats.likes })}</div>
            <div>{t('common.views', { count: stats.views })}</div>
          </>
        ) : null}
        {!stats && statsStatus === 'pending' ? (
          <div className='flex justify-end gap-2'>
            <Skeleton data-testid='counter-skeleton' className='h-3 w-10' />
            <Skeleton data-testid='counter-skeleton' className='h-3 w-10' />
          </div>
        ) : null}
      </div>
    </Link>
  )
}

export default PostCards
