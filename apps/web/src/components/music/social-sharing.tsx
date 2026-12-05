'use client'
import { useTranslations } from '@isyuricunha/i18n/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@isyuricunha/ui'
import { SiX, SiFacebook } from '@icons-pack/react-simple-icons'
import { Share2, Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'

import { useTRPC } from '@/trpc/react'
import Link from '../link'
import SocialShare from '../social-share'
import MusicImage from './music-image'
import { useQuery } from '@tanstack/react-query'

const SocialSharing = () => {
  const api = useTRPC()
  const t = useTranslations()
  const [copiedTrack, setCopiedTrack] = useState<string | null>(null)

  const { data: currentTrack } = useQuery(api.lastfm.getCurrentlyPlaying.queryOptions())
  const { data: topTracks } = useQuery(api.lastfm.getTopTracks.queryOptions())

  const shareTrack = async (track: any, platform: 'twitter' | 'facebook' | 'copy') => {
    const shareText = t('spotify.social.share-text', { name: track.name, artist: track.artist })
    const shareUrl: string = track.url || track.songUrl

    switch (platform) {
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
          '_blank'
        )
        break
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
          '_blank'
        )
        break
      case 'copy':
        try {
          await navigator.clipboard.writeText(`${shareText} ${shareUrl}`)
          setCopiedTrack(shareUrl)
          setTimeout(() => setCopiedTrack(null), 2000)
        } catch (error) {
          console.error('Failed to copy to clipboard:', error)
        }
        break
    }
  }

  const featuredTracks = topTracks?.slice(0, 3) || []

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-base sm:text-lg'>
          <Share2 className='h-5 w-5' />
          {t('spotify.social.title')}
        </CardTitle>
        <CardDescription className='text-xs sm:text-sm'>
          {t('spotify.social.subtitle')}
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Currently Playing */}
        {currentTrack && (
          <div>
            <h4 className='mb-3 text-sm font-medium sm:text-base'>
              {t('spotify.social.now-playing')}
            </h4>
            <div className='bg-bg-hover flex items-center gap-3 rounded-lg p-3'>
              <div className='relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg'>
                <MusicImage
                  src={currentTrack.albumImage}
                  alt={`${currentTrack.album} album cover`}
                  width={48}
                  height={48}
                  sizes='48px'
                />
              </div>
              <div className='min-w-0 flex-1'>
                <h5 className='truncate text-sm font-medium sm:text-base'>{currentTrack.name}</h5>
                <p className='text-text-secondary truncate text-xs sm:text-sm'>
                  {currentTrack.artist}
                </p>
              </div>
              <div className='flex items-center gap-1'>
                <button
                  type='button'
                  onClick={() => shareTrack(currentTrack, 'twitter')}
                  className='hover:bg-bg-hover rounded-lg p-2 transition-colors'
                  title={t('spotify.social.buttons.twitter')}
                  aria-label={t('spotify.social.buttons.twitter')}
                >
                  <SiX aria-hidden='true' className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() => shareTrack(currentTrack, 'facebook')}
                  className='hover:bg-bg-hover rounded-lg p-2 transition-colors'
                  title={t('spotify.social.buttons.facebook')}
                  aria-label={t('spotify.social.buttons.facebook')}
                >
                  <SiFacebook aria-hidden='true' className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() => shareTrack(currentTrack, 'copy')}
                  className='hover:bg-bg-hover rounded-lg p-2 transition-colors'
                  title={t('spotify.social.buttons.copy')}
                  aria-label={t('spotify.social.buttons.copy')}
                >
                  {copiedTrack === currentTrack.songUrl ? (
                    <span aria-hidden='true' className='text-accent-earth-text text-xs'>
                      ✓
                    </span>
                  ) : (
                    <Copy aria-hidden='true' className='h-4 w-4' />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Featured Tracks */}
        {featuredTracks.length > 0 && (
          <div>
            <h4 className='mb-3 text-sm font-medium sm:text-base'>
              {t('spotify.social.top-tracks')}
            </h4>
            <div className='space-y-3'>
              {featuredTracks.map((track: any, index: number) => (
                <div
                  key={track.url ?? track.id ?? index}
                  className='bg-bg-surface hover:bg-bg-hover flex items-center gap-3 rounded-lg p-3 transition-colors'
                >
                  <div className='bg-accent-earth text-text-inverse flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium'>
                    {index + 1}
                  </div>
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
                    <h5 className='truncate text-xs font-medium sm:text-sm'>{track.name}</h5>
                    <p className='text-text-secondary truncate text-[10px] sm:text-xs'>
                      {track.artist}
                    </p>
                  </div>
                  <div className='flex items-center gap-1'>
                    <button
                      type='button'
                      onClick={() => shareTrack(track, 'twitter')}
                      className='hover:bg-bg-hover rounded-lg p-1.5 transition-colors'
                      title={t('spotify.social.buttons.twitter')}
                      aria-label={t('spotify.social.buttons.twitter')}
                    >
                      <SiX aria-hidden='true' className='h-3 w-3' />
                    </button>
                    <button
                      type='button'
                      onClick={() => shareTrack(track, 'facebook')}
                      className='hover:bg-bg-hover rounded-lg p-1.5 transition-colors'
                      title={t('spotify.social.buttons.facebook')}
                      aria-label={t('spotify.social.buttons.facebook')}
                    >
                      <SiFacebook aria-hidden='true' className='h-3 w-3' />
                    </button>
                    <button
                      type='button'
                      onClick={() => shareTrack(track, 'copy')}
                      className='hover:bg-bg-hover rounded-lg p-1.5 transition-colors'
                      title={t('spotify.social.buttons.copy')}
                      aria-label={t('spotify.social.buttons.copy')}
                    >
                      {copiedTrack === track.url ? (
                        <span aria-hidden='true' className='text-accent-earth-text text-xs'>
                          ✓
                        </span>
                      ) : (
                        <Copy aria-hidden='true' className='h-3 w-3' />
                      )}
                    </button>
                    <Link
                      href={track.url}
                      className='hover:bg-bg-hover rounded-lg p-1.5 transition-colors'
                      title={t('spotify.social.buttons.open')}
                      aria-label={t('spotify.social.buttons.open')}
                    >
                      <ExternalLink aria-hidden='true' className='h-3 w-3' />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Share Profile */}
        <div className='border-t pt-4'>
          <h4 className='mb-3 text-sm font-medium sm:text-base'>
            {t('spotify.social.profile.title')}
          </h4>
          <div className='flex justify-center'>
            <SocialShare
              title={t('spotify.social.profile.share-title')}
              url='/music'
              description={t('spotify.social.profile.share-description')}
              hashtags={['music', 'lastfm', 'nowplaying']}
              className='w-full'
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default SocialSharing
