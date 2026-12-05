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
import { UserIcon, Grid3X3, List, Shuffle } from 'lucide-react'
import { useState, useMemo, useSyncExternalStore } from 'react'

import { useTRPC } from '@/trpc/react'
import TimeRangeToggle from './time-range-toggle'
import { exportJson, exportTopArtistsCsv } from '@/utils/exporters/music'

import Link from '../link'
import MusicImage from './music-image'
import { useQuery } from '@tanstack/react-query'

function noopUnsubscribe() {
  return
}

const subscribeToMount = () => noopUnsubscribe
const getClientMountedSnapshot = () => true
const getServerMountedSnapshot = () => false

const getStableShuffleRank = (value: string) => {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + (value.codePointAt(index) ?? 0)) >>> 0
  }
  return hash
}

const TopArtistsSection = () => {
  const api = useTRPC()
  const t = useTranslations()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [isShuffled, setIsShuffled] = useState(true)
  const [timeRange, setTimeRange] = useState<'short_term' | 'medium_term' | 'long_term'>(
    'short_term'
  )
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  )

  const {
    data: artists,
    refetch,
    isLoading,
    error
  } = useQuery(
    api.lastfm.getTopArtistsByRange.queryOptions({ time_range: timeRange }, { staleTime: 300_000 })
  )

  type Artist = NonNullable<typeof artists>[number]

  // Shuffle artists when requested
  const displayedArtists = useMemo(() => {
    if (!artists) return []
    if (isShuffled) {
      return artists.toSorted(
        (a, b) => getStableShuffleRank(a.id || a.name) - getStableShuffleRank(b.id || b.name)
      )
    }
    return artists
  }, [artists, isShuffled])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refetch()
    setIsRefreshing(false)
  }

  const handleExportCsv = () => {
    if (artists && artists.length > 0) exportTopArtistsCsv(artists)
  }

  const handleExportJson = () => {
    if (artists) exportJson('top-artists.json', artists)
  }

  if (isLoading) {
    return (
      <Card className='max-w-full min-w-0'>
        <CardHeader>
          <CardTitle>{t('spotify.top-artists.title')}</CardTitle>
          <CardDescription>{t('spotify.top-artists.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className='flex flex-col items-center space-y-2'>
                <Skeleton className='h-16 w-16 rounded-full' />
                <Skeleton className='h-4 w-20' />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className='max-w-full min-w-0'>
        <CardHeader>
          <CardTitle>{t('spotify.top-artists.title')}</CardTitle>
          <CardDescription>{t('spotify.top-artists.subtitle')}</CardDescription>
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

  if (!artists || artists.length === 0) {
    return (
      <Card className='max-w-full min-w-0'>
        <CardHeader>
          <CardTitle>{t('spotify.top-artists.title')}</CardTitle>
          <CardDescription>{t('spotify.top-artists.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-between'>
            <p className='text-text-secondary'>{t('spotify.top-artists.no-data')}</p>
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

  return (
    <Card className='max-w-full min-w-0'>
      <CardHeader className='min-w-0'>
        {/* Title and subtitle */}
        <div>
          <CardTitle className='text-base sm:text-lg'>{t('spotify.top-artists.title')}</CardTitle>
          <CardDescription className='text-xs sm:text-sm'>
            {t('spotify.top-artists.subtitle')}
          </CardDescription>
        </div>
        {/* Controls row beneath title, wraps on small screens */}
        <div className='mt-3 flex min-w-0 flex-wrap items-center gap-2'>
          <TimeRangeToggle value={timeRange} onChange={setTimeRange} />
          {/* View mode toggle: list vs grid */}
          <div className='bg-bg-hover inline-flex items-center gap-1 rounded-md p-1 text-xs'>
            <button
              type='button'
              onClick={() => setViewMode('list')}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-bg-base text-text-primary shadow'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              title={t('spotify.top-artists.tooltips.view-list')}
              aria-label={t('spotify.top-artists.tooltips.view-list')}
              aria-pressed={viewMode === 'list'}
            >
              <List className='h-4 w-4' />
            </button>
            <button
              type='button'
              onClick={() => setViewMode('grid')}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-bg-base text-text-primary shadow'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              title={t('spotify.top-artists.tooltips.view-grid')}
              aria-label={t('spotify.top-artists.tooltips.view-grid')}
              aria-pressed={viewMode === 'grid'}
            >
              <Grid3X3 className='h-4 w-4' />
            </button>
          </div>
          <button
            type='button'
            onClick={() => setIsShuffled(!isShuffled)}
            className={`rounded-md p-1.5 transition-colors ${
              isShuffled
                ? 'bg-accent-earth text-text-inverse'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
            }`}
            title={t(
              isShuffled
                ? 'spotify.top-artists.tooltips.shuffle-on'
                : 'spotify.top-artists.tooltips.shuffle-off'
            )}
          >
            <Shuffle className='h-4 w-4' />
          </button>
          <button
            type='button'
            onClick={handleExportCsv}
            className='text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-md px-2 py-1 text-xs transition-colors'
            title={t('spotify.export.csv')}
          >
            CSV
          </button>
          <button
            type='button'
            onClick={handleExportJson}
            className='text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-md px-2 py-1 text-xs transition-colors'
            title={t('spotify.export.json')}
          >
            JSON
          </button>
          <button
            type='button'
            onClick={handleRefresh}
            disabled={isRefreshing}
            className='text-text-secondary hover:text-text-primary text-sm disabled:opacity-50'
          >
            {t('spotify.refresh')}
          </button>
        </div>
      </CardHeader>
      <CardContent className='min-w-0'>
        {viewMode === 'grid' ? (
          <div className='grid min-w-0 grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
            {displayedArtists.map((artist: Artist) => (
              <Link
                key={artist.id}
                href={artist.url}
                className='hover:bg-bg-hover group flex min-w-0 flex-col items-center space-y-2 rounded-lg p-2 transition-colors'
              >
                <div className='relative h-16 w-16 overflow-hidden rounded-full'>
                  <MusicImage
                    src={artist.image}
                    alt={`${artist.name} artist photo`}
                    fallbackIcon={<UserIcon className='text-text-secondary h-6 w-6' />}
                    width={64}
                    height={64}
                    sizes='64px'
                  />
                </div>
                <div className='w-full min-w-0 text-center'>
                  <h3 className='group-hover:text-accent-earth-text w-full truncate text-xs font-medium sm:text-sm'>
                    {artist.name}
                  </h3>
                  {artist.genres && artist.genres.length > 0 && (
                    <p className='text-text-secondary w-full truncate text-[10px] sm:text-xs'>
                      {artist.genres.slice(0, 2).join(', ')}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className='min-w-0 space-y-3'>
            {displayedArtists.map((artist: Artist) => (
              <Link
                key={artist.id}
                href={artist.url}
                className='hover:bg-bg-hover group flex items-center gap-4 rounded-lg p-3 transition-colors'
              >
                <div className='flex min-w-0 flex-1 items-center gap-4'>
                  <div className='relative h-12 w-12 shrink-0 overflow-hidden rounded-full'>
                    <MusicImage
                      src={artist.image}
                      alt={`${artist.name} artist photo`}
                      fallbackIcon={<UserIcon className='text-text-secondary h-4 w-4' />}
                      width={48}
                      height={48}
                      sizes='48px'
                    />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <h3 className='group-hover:text-accent-earth-text truncate text-sm font-medium'>
                      {artist.name}
                    </h3>
                    {artist.genres && artist.genres.length > 0 && (
                      <p className='text-text-secondary truncate text-xs'>
                        {artist.genres.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </div>
                  <div className='shrink-0 text-right'>
                    <p className='text-text-secondary text-xs'>
                      {isMounted ? artist.followers.toLocaleString() : artist.followers}{' '}
                      {t('spotify.followers')}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TopArtistsSection
