'use client'
import * as React from 'react'
import { Star, GitFork, ExternalLink } from 'lucide-react'
import { Badge, Skeleton } from '@isyuricunha/ui'
import { useTranslations } from '@isyuricunha/i18n/client'
import { usePublicGithubRepos } from '@/hooks/use-public-github-data'
import Link from './link'

type Repo = {
  name: string
  description?: string | null
  stargazersCount: number
  forksCount?: number
  openIssuesCount?: number
  language?: string | null
  url: string
  updatedAt?: string
}

type GithubReposProps = {
  initialRepos: Repo[]
}

const GithubRepos = ({ initialRepos }: GithubReposProps) => {
  const t = useTranslations()
  const query = usePublicGithubRepos()
  const repos =
    query.data?.repos?.map((repo) => ({
      ...repo,
      stargazersCount: repo.stargazersCount ?? 0
    })) ?? initialRepos

  if (repos.length === 0) {
    if (query.isPending) return <Skeleton className='h-24 w-full' aria-busy='true' />

    return <p className='text-muted-foreground text-sm sm:text-base'>{t('projects.repos.empty')}</p>
  }

  return (
    <div className='grid gap-3 md:grid-cols-3 lg:grid-cols-4'>
      {repos.map((repo) => (
        <GithubRepoCard key={repo.name} repo={repo} />
      ))}
    </div>
  )
}

const GithubRepoCard = ({ repo }: { repo: Repo }) => {
  return (
    <Link
      href={repo.url}
      className='group relative overflow-hidden rounded-lg border border-[var(--border-subtle)] p-3 transition-all hover:border-[var(--accent-border)] hover:shadow-md dark:hover:border-[var(--accent-border)]'
    >
      {/* External link indicator */}
      <div className='absolute top-3 right-3 opacity-0 transition-opacity group-hover:opacity-100'>
        <ExternalLink className='text-muted-foreground h-4 w-4' />
      </div>

      <div className='space-y-2'>
        <div className='space-y-1'>
          <h3 className='group-hover:text-accent-earth-text line-clamp-1 pr-8 text-sm font-medium transition-colors'>
            {repo.name}
          </h3>
          {repo.description && (
            <p className='text-muted-foreground line-clamp-2 text-xs'>{repo.description}</p>
          )}
        </div>

        {/* GitHub Stats */}
        <div className='text-muted-foreground flex items-center gap-3 text-xs'>
          <div className='flex items-center gap-1'>
            <Star className='text-accent-earth-text h-3 w-3' />
            <span>{repo.stargazersCount}</span>
          </div>
          {repo.forksCount !== undefined && (
            <div className='flex items-center gap-1'>
              <GitFork className='h-3 w-3' />
              <span>{repo.forksCount}</span>
            </div>
          )}
        </div>

        {/* Language */}
        <div className='flex items-center justify-between'>
          {repo.language && (
            <Badge variant='secondary' className='px-2 py-0.5 text-xs'>
              {repo.language}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  )
}

export default GithubRepos
