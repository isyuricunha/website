'use client'
import { useMemo } from 'react'
import { useTranslations } from '@isyuricunha/i18n/client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton
} from '@isyuricunha/ui'
import { useTRPC } from '@/trpc/react'
import { useQuery } from '@tanstack/react-query'

// Day keys for i18n lookups (Sun..Sat)
const dayKeys: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'> = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat'
]

const cellColors = (v: number, max: number) => {
  // Opacity-based single hue (orange) for a cleaner look: four distinct
  // intensity bands so the heatmap actually communicates play frequency.
  const ratio = max === 0 ? 0 : v / max
  if (ratio === 0) return 'bg-bg-surface'
  if (ratio < 0.25) return 'bg-[var(--accent-dim)] opacity-25'
  if (ratio < 0.5) return 'bg-[var(--accent-dim)] opacity-50'
  if (ratio < 0.75) return 'bg-[var(--accent-dim)] opacity-75'
  return 'bg-[var(--accent-dim)]'
}

const ListeningHeatmap = () => {
  const api = useTRPC()
  const t = useTranslations()
  const td = (key: string) => (t as any)(key) as string
  const {
    data: tracks,
    isLoading,
    error,
    refetch,
    isRefetching
  } = useQuery(api.lastfm.getRecentlyPlayed.queryOptions(undefined, { staleTime: 300_000 }))

  // Aggregate plays per weekday (0=Sun..6=Sat) for a simpler, compact heatmap
  const { byDay, max } = useMemo(() => {
    const byDay: number[] = Array.from({ length: 7 }, () => 0)
    const playedTracks = tracks ?? []
    for (const tr of playedTracks) {
      const d = new Date(tr.playedAt)
      const idx = d.getDay()
      if (typeof byDay[idx] === 'number') {
        byDay[idx] = (byDay[idx] ?? 0) + 1
      }
    }
    const max = byDay.reduce((m, v) => Math.max(m, v), 0)
    return { byDay, max }
  }, [tracks])

  const content = (() => {
    if (isLoading) {
      return (
        <div className='space-y-2'>
          {Array.from({ length: 7 }, (_, r) => (
            <Skeleton key={r} className='h-5 w-full' />
          ))}
        </div>
      )
    }

    if (error) {
      return <p className='text-text-secondary text-sm'>{t('spotify.error')}</p>
    }

    if (!tracks?.length) {
      return <p className='text-text-secondary text-sm'>{t('spotify.no-data')}</p>
    }

    return (
      <div className='space-y-6'>
        <div className='relative grid w-full grid-cols-7 gap-3 sm:gap-4'>
          <div
            aria-hidden
            className='bg-bg-hover pointer-events-none absolute inset-x-0 top-[38%] -z-10 h-9 -translate-y-1/2 rounded-md sm:top-[40%] sm:h-11'
          />
          {byDay.map((v, dayIdx) => {
            const dayKey = dayKeys[dayIdx] ?? 'sun'

            return (
              <div key={`col-${dayIdx}`} className='flex flex-col items-center gap-2'>
                <div
                  className={`ring-border/50 aspect-square w-full rounded-md ${cellColors(v, max)} ring-1 transition duration-150 hover:scale-[1.04] hover:ring-4 hover:ring-[var(--accent-border)]`}
                  title={`${td(`spotify.heatmap.days.${dayKey}`)} — ${v}`}
                />
                <div className='text-text-secondary text-center text-[11px] leading-none'>
                  {td(`spotify.heatmap.days.${dayKey}`)}
                </div>
              </div>
            )
          })}
        </div>

        <div className='flex items-center gap-2'>
          <span className='text-text-secondary text-[10px]'>{t('spotify.heatmap.legend.low')}</span>
          <div className='flex items-center gap-0.5'>
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`ring-border/50 h-3 w-3 rounded-[3px] ${
                  [
                    'bg-bg-surface',
                    'bg-[var(--accent-dim)] opacity-25',
                    'bg-[var(--accent-dim)] opacity-50',
                    'bg-[var(--accent-dim)] opacity-75',
                    'bg-[var(--accent-dim)]'
                  ][i]
                } ring-1`}
              />
            ))}
          </div>
          <span className='text-text-secondary text-[10px]'>
            {t('spotify.heatmap.legend.high')}
          </span>
        </div>
      </div>
    )
  })()

  return (
    <Card>
      <CardHeader>
        {/* Title and subtitle */}
        <div>
          <CardTitle className='text-base sm:text-lg'>{t('spotify.heatmap.title')}</CardTitle>
          <CardDescription className='text-xs sm:text-sm'>
            {t('spotify.heatmap.subtitle')}
          </CardDescription>
        </div>
        {/* Controls row beneath title, wraps on small screens; extra spacing for clarity */}
        <div className='mt-6 flex flex-wrap items-center gap-5 sm:gap-7'>
          <button
            type='button'
            onClick={() => refetch()}
            disabled={isRefetching}
            className='text-text-secondary hover:text-text-primary text-sm disabled:opacity-50'
          >
            {t('spotify.refresh')}
          </button>
        </div>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  )
}

export default ListeningHeatmap
