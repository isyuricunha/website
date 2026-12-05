'use client'
import { flags } from '@isyuricunha/env'
import { useFormatter, useTranslations } from '@isyuricunha/i18n/client'
import { linkVariants } from '@isyuricunha/ui'
import { StarIcon } from 'lucide-react'
import { useMemo } from 'react'

import { FOOTER_LINKS } from '@/config/links'
import { useTRPC } from '@/trpc/react'

import Link from '../link'

import NowPlaying from './now-playing'
import { useQuery } from '@tanstack/react-query'

const Footer = () => {
  const api = useTRPC()
  const { status, data } = useQuery(
    api.github.getRepoStars.queryOptions(undefined, {
      staleTime: 1000 * 60 * 60
    })
  )
  const t_layout = useTranslations('layout')
  const t_common = useTranslations('common')
  const format = useFormatter()
  const currentYear = useMemo(() => new Date().getFullYear(), [])

  return (
    <footer className='orbita-shell orbita-footer relative flex flex-col border-t border-[var(--border-faint)]'>
      {flags.lastfm ? <NowPlaying /> : null}
      <div className='mt-5 grid grid-cols-2 gap-x-3 sm:grid-cols-3'>
        {FOOTER_LINKS.map((list) => (
          <div key={list.id} className='mb-10 flex flex-col items-start gap-4 pr-4'>
            {list.links.map((link) => {
              const { href, key } = link

              return (
                <Link key={href} href={href} className={linkVariants({ variant: 'muted' })}>
                  {t_layout(key)}
                </Link>
              )
            })}
          </div>
        ))}
      </div>
      <div className='text-muted-foreground mt-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm'>
        <div>Yuri Cunha | &copy; {currentYear}</div>
        <Link
          href='https://github.com/isyuricunha/website'
          className='flex items-center justify-center overflow-hidden rounded-md border border-[var(--border-default)] transition-colors hover:border-[var(--border-strong)]'
        >
          <div className='bg-bg-surface flex h-8 items-center gap-2 border-r border-[var(--border-default)] px-2'>
            <StarIcon className='size-4' />
            <span className='font-medium'>{t_layout('star')}</span>
          </div>
          <div className='bg-bg-base flex h-8 items-center px-3'>
            {status === 'pending' ? '--' : null}
            {status === 'error' ? t_common('error') : null}
            {status === 'success'
              ? format.number(data, {
                  notation: 'compact',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 1
                })
              : null}
          </div>
        </Link>
      </div>
    </footer>
  )
}

export default Footer
