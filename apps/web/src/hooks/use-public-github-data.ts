'use client'

import { useQuery } from '@tanstack/react-query'

import {
  GITHUB_DATA_TTL_SECONDS,
  type NowGithubProjectsResponse,
  type PublicGithubReposResponse
} from '@/lib/public-github-data'

const fetchPublicData = async <T>(pathname: string): Promise<T> => {
  const response = await fetch(pathname, { credentials: 'omit' })
  if (!response.ok) throw new Error('Public GitHub data unavailable')

  return (await response.json()) as T
}

const queryOptions = {
  staleTime: GITHUB_DATA_TTL_SECONDS * 1000,
  refetchOnWindowFocus: false,
  retry: 1
} as const

export const usePublicGithubRepos = () =>
  useQuery({
    queryKey: ['public-github', 'repos'],
    queryFn: () => fetchPublicData<PublicGithubReposResponse>('/api/public/github/repos'),
    ...queryOptions
  })

export const useNowGithubProjects = () =>
  useQuery({
    queryKey: ['public-github', 'now'],
    queryFn: () => fetchPublicData<NowGithubProjectsResponse>('/api/public/github/now'),
    ...queryOptions
  })
