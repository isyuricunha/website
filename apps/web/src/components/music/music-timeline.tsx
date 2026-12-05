'use client'
import { useTranslations } from '@isyuricunha/i18n/client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton
} from '@isyuricunha/ui'
import { Clock, Calendar, TrendingUp, Music } from 'lucide-react'
import { useState, useMemo, useSyncExternalStore } from 'react'

import { useTRPC } from '@/trpc/react'
import Link from '../link'
import MusicImage from './music-image'
import { useQuery } from '@tanstack/react-query'

function noopUnsubscribe() {
  return
}

const subscribeToMount = () => noopUnsubscribe
const getClientMountedSnapshot = () => true
const getServerMountedSnapshot = () => false

const MusicTimeline = () => {
  const api = useTRPC()
  const t = useTranslations()
  const td = (key: string, values?: Record<string, any>) => (t as any)(key, values) as string
  const [isRefreshing, setIsRefreshing] = useState(false)
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  )

  const {
    data: recentTracks,
    refetch,
    isLoading,
    error
  } = useQuery(
    api.lastfm.getRecentlyPlayed.queryOptions(undefined, {
      staleTime: 300_000 // 5 minutes
    })
  )

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refetch()
    setIsRefreshing(false)
  }

  // Group tracks by time periods
  const timelineData = useMemo(() => {
    type RecentTrack = NonNullable<typeof recentTracks>[number]
    type Period = 'last-hour' | 'today' | 'yesterday' | 'this-week' | 'earlier'
    if (!recentTracks) return []

    const now = new Date()
    const groups: Record<Period, RecentTrack[]> = {
      'last-hour': [],
      today: [],
      yesterday: [],
      'this-week': [],
      earlier: []
    }

    for (const track of recentTracks) {
      const playedAt = new Date(track.playedAt)
      const diffInHours = (now.getTime() - playedAt.getTime()) / (1000 * 60 * 60)
      const diffInDays = diffInHours / 24

      if (diffInHours < 1) {
        groups['last-hour'].push(track)
      } else if (diffInDays < 1) {
        groups['today'].push(track)
      } else if (diffInDays < 2) {
        groups['yesterday'].push(track)
      } else if (diffInDays < 7) {
        groups['this-week'].push(track)
      } else {
        groups['earlier'].push(track)
      }
    }

    return Object.entries(groups)
      .filter(([, tracks]) => tracks.length > 0)
      .map(([period, tracks]) => ({ period, tracks }))
  }, [recentTracks])

  const formatTime = (playedAt: string) => {
    const date = new Date(playedAt)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (playedAt: string) => {
    const date = new Date(playedAt)
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base sm:text-lg'>
            <Clock className='h-5 w-5' />
            {t('spotify.timeline.title')}
          </CardTitle>
          <CardDescription className='text-xs sm:text-sm'>
            {t('spotify.timeline.subtitle')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className='space-y-3'>
                <Skeleton className='h-4 w-32' />
                <div className='ml-4 space-y-3'>
                  <div className='flex items-center gap-3'>
                    <Skeleton className='h-10 w-10 rounded-lg' />
                    <div className='flex-1 space-y-2'>
                      <Skeleton className='h-3 w-40' />
                      <Skeleton className='h-3 w-24' />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base sm:text-lg'>
            <Clock className='h-5 w-5' />
            {t('spotify.timeline.title')}
          </CardTitle>
          <CardDescription className='text-xs sm:text-sm'>
            {t('spotify.timeline.subtitle')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-between'>
            <p className='text-text-secondary'>{t('spotify.error')}</p>
            <button
              type='button'
              onClick={handleRefresh}
              disabled={isRefreshing}
              className='text-text-secondary hover:text-text-primary text-sm disabled:opacity-50'
            >
              {t('spotify.refresh')}
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!recentTracks || recentTracks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base sm:text-lg'>
            <Clock className='h-5 w-5' />
            {t('spotify.timeline.title')}
          </CardTitle>
          <CardDescription className='text-xs sm:text-sm'>
            {t('spotify.timeline.subtitle')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='py-8 text-center'>
            <Music className='text-text-secondary mx-auto mb-4 h-12 w-12' />
            <p className='text-text-secondary text-sm'>{t('spotify.timeline.empty')}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='flex items-center gap-2 text-base sm:text-lg'>
              <Clock className='h-5 w-5' />
              {t('spotify.timeline.title')}
            </CardTitle>
            <CardDescription className='text-xs sm:text-sm'>
              {t('spotify.timeline.subtitle')}
            </CardDescription>
          </div>
          <button
            type='button'
            onClick={handleRefresh}
            disabled={isRefreshing}
            className='text-text-secondary hover:text-text-primary text-xs disabled:opacity-50 sm:text-sm'
          >
            {t('spotify.refresh')}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <div className='space-y-6'>
          {timelineData.map(({ period, tracks }) => (
            <div key={period} className='relative'>
              {/* Timeline Header */}
              <div className='mb-4 flex items-center gap-2'>
                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-dim)]'>
                  {period === 'last-hour' ? (
                    <Clock className='text-accent-earth-text h-4 w-4' />
                  ) : (
                    <Calendar className='text-accent-earth-text h-4 w-4' />
                  )}
                </div>
                <h3 className='text-sm font-medium sm:text-base'>
                  {td(`spotify.timeline.periods.${period}`)}
                </h3>
                <span className='text-text-secondary text-xs sm:text-sm'>
                  {td('spotify.timeline.count', {
                    count: tracks.length,
                    label: td(`spotify.timeline.labels.${tracks.length === 1 ? 'track' : 'tracks'}`)
                  })}
                </span>
              </div>

              {/* Timeline Items */}
              <div className='ml-4 space-y-4 border-l-[0.5px] border-[var(--border-subtle)] pl-6'>
                {tracks.slice(0, 5).map((track) => (
                  <div key={`${track.id}-${track.playedAt}`} className='relative'>
                    {/* Timeline Dot */}
                    <div className='bg-accent-earth border-bg-base absolute top-2 -left-[1.75rem] h-3 w-3 rounded-full border' />

                    {/* Track Item */}
                    <Link
                      href={track.url}
                      className='hover:bg-bg-hover group flex items-center gap-3 rounded-lg p-3 transition-colors'
                    >
                      <div className='relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg'>
                        <MusicImage
                          src={track.albumImage}
                          alt={`${track.album} album cover`}
                          width={40}
                          height={40}
                          sizes='40px'
                        />
                      </div>
                      <div className='min-w-0 flex-1'>
                        <h4 className='group-hover:text-accent-earth-text truncate text-xs font-medium sm:text-sm'>
                          {track.name}
                        </h4>
                        <p className='text-text-secondary truncate text-[10px] sm:text-xs'>
                          {track.artist} • {track.album}
                        </p>
                      </div>
                      <div className='text-right'>
                        <p className='text-text-secondary text-[10px] sm:text-xs'>
                          {isMounted ? formatTime(track.playedAt) : '...'}
                        </p>
                        <p className='text-text-secondary text-[10px] sm:text-xs'>
                          {isMounted ? formatDate(track.playedAt) : '...'}
                        </p>
                      </div>
                    </Link>
                  </div>
                ))}

                {/* Show more indicator */}
                {tracks.length > 5 && (
                  <div className='relative'>
                    <div className='bg-bg-hover border-bg-base absolute top-2 -left-[1.75rem] h-3 w-3 rounded-full border' />
                    <div className='p-3 text-center'>
                      <p className='text-text-secondary text-xs sm:text-sm'>
                        {t('spotify.timeline.more-tracks', { count: tracks.length - 5 })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Timeline Stats */}
        <div className='mt-6 border-t pt-6'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='text-center'>
              <div className='mb-1 flex items-center justify-center gap-2'>
                <TrendingUp className='text-text-secondary h-4 w-4' />
                <span className='text-text-secondary text-xs sm:text-sm'>
                  {t('spotify.timeline.labels.total-tracks')}
                </span>
              </div>
              <p className='text-lg font-medium sm:text-xl'>{recentTracks.length}</p>
            </div>
            <div className='text-center'>
              <div className='mb-1 flex items-center justify-center gap-2'>
                <Music className='text-text-secondary h-4 w-4' />
                <span className='text-text-secondary text-xs sm:text-sm'>
                  {t('spotify.timeline.labels.unique-artists')}
                </span>
              </div>
              <p className='text-lg font-medium sm:text-xl'>
                {new Set(recentTracks.map((track: any) => track.artist)).size}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default MusicTimeline
