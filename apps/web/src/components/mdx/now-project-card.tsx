'use client'

import type { ReactNode } from 'react'
import { Badge } from '@isyuricunha/ui'
import { useLocale, useTranslations } from '@isyuricunha/i18n/client'
import { Clock, ExternalLink, Globe, Tag } from 'lucide-react'
import { SiGithub } from '@icons-pack/react-simple-icons'

import { useNowGithubProjects } from '@/hooks/use-public-github-data'
import type { NowGithubProject } from '@/lib/public-github-data'
import Link from '../link'

type NowProjectCardProps = {
  repo: string
  name?: string
  website?: string
  children?: ReactNode
  initialData: NowGithubProject | null
}

const format_date = (iso: string, locale: string) => {
  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) return null

  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    }).format(date)
  } catch {
    return new Intl.DateTimeFormat('en', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    }).format(date)
  }
}

const NowProjectCard = (props: NowProjectCardProps) => {
  const { repo, name, website, children, initialData } = props

  const t = useTranslations('component.now-project')
  const locale = useLocale()
  const query = useNowGithubProjects()
  const repoData = query.data?.[repo] ?? initialData
  const latestRelease = repoData?.latestRelease

  const displayName = name ?? repoData?.fullName ?? repo
  const githubUrl = repoData?.url ?? `https://github.com/${repo}`
  const updatedLabel = repoData?.pushedAt ? format_date(repoData.pushedAt, locale) : null
  const repoWebsite = website ?? repoData?.homepage ?? null
  const commitsUrl = repoData?.defaultBranch
    ? `${githubUrl}/commits/${repoData.defaultBranch}`
    : `${githubUrl}/commits`

  return (
    <div className='not-prose my-4 rounded-lg border p-4'>
      <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <Link href={githubUrl} className='flex items-center gap-2 font-semibold no-underline'>
              <SiGithub className='h-4 w-4' />
              <span className='truncate'>{displayName}</span>
              <ExternalLink className='text-muted-foreground h-3.5 w-3.5' />
            </Link>
          </div>

          {children ? <div className='text-muted-foreground mt-2 text-sm'>{children}</div> : null}
        </div>

        <div className='flex flex-wrap items-center gap-2 sm:justify-end'>
          {repoWebsite ? (
            <Link href={repoWebsite} className='no-underline'>
              <Badge variant='secondary' className='gap-1'>
                <Globe className='h-3 w-3' />
                {t('website')}
              </Badge>
            </Link>
          ) : null}

          {latestRelease?.tag ? (
            <Link href={latestRelease.url} className='no-underline'>
              <Badge variant='secondary' className='gap-1'>
                <Tag className='h-3 w-3' />
                {t('release')}: {latestRelease.tag}
              </Badge>
            </Link>
          ) : null}

          {updatedLabel ? (
            <Link href={commitsUrl} className='no-underline'>
              <Badge variant='secondary' className='gap-1'>
                <Clock className='h-3 w-3' />
                {t('updated')}: {updatedLabel}
              </Badge>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default NowProjectCard
