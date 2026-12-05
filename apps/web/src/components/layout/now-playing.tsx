'use client'
import { useTranslations } from '@isyuricunha/i18n/client'

import { Music } from 'lucide-react'
import { useTRPC } from '@/trpc/react'

import Link from '../link'
import { useQuery } from '@tanstack/react-query'

const NowPlaying = () => {
  const api = useTRPC()
  const { status, data } = useQuery(
    api.lastfm.get.queryOptions(undefined, {
      staleTime: 1000 * 60
    })
  )
  const t = useTranslations()

  const isPlaying = status === 'success' && data.isPlaying && data.songUrl
  const notListening = status === 'success' && (!data.isPlaying || !data.songUrl)

  return (
    <div className='flex items-center gap-4'>
      <div className='relative flex h-5 w-5 items-center justify-center'>
        {isPlaying ? (
          <div className='flex h-3 items-end gap-[2px]'>
            <div className='bg-accent-earth animate-music-bar-1 w-[3px] opacity-80' />
            <div className='bg-accent-earth animate-music-bar-2 w-[3px] opacity-80' />
            <div className='bg-accent-earth animate-music-bar-3 w-[3px] opacity-80' />
          </div>
        ) : (
          <Music className='text-muted-foreground h-4 w-4 opacity-50' />
        )}
      </div>

      <div className='inline-flex w-full items-center justify-center gap-1 text-sm md:justify-start'>
        <p>
          {status === 'pending' ? t('layout.now-playing.loading') : null}
          {status === 'error' ? t('layout.now-playing.error') : null}
          {isPlaying ? (
            <Link href={data.songUrl ?? undefined}>
              {data.name} - {data.artist}
            </Link>
          ) : null}
          {notListening ? t('layout.now-playing.not-listening') : null}
        </p>
      </div>
    </div>
  )
}

export default NowPlaying
