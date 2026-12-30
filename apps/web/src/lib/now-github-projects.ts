import { env } from '@isyuricunha/env'

import {
  GITHUB_DATA_TTL_SECONDS,
  NOW_PROJECT_REPOS,
  type NowGithubProject,
  type NowGithubProjectsResponse
} from './public-github-data'

const fetchGithub = async <T>(pathname: string, mode: 'build' | 'refresh'): Promise<T | null> => {
  try {
    const response = await fetch(`https://api.github.com/repos/${pathname}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(env.GITHUB_TOKEN && { Authorization: `Bearer ${env.GITHUB_TOKEN}` })
      },
      ...(mode === 'build'
        ? { cache: 'force-cache' as const }
        : { next: { revalidate: GITHUB_DATA_TTL_SECONDS } })
    })

    return response.ok ? ((await response.json()) as T) : null
  } catch {
    return null
  }
}

export const getNowGithubProject = async (
  repo: string,
  mode: 'build' | 'refresh' = 'refresh'
): Promise<NowGithubProject | null> => {
  if (NOW_PROJECT_REPOS.every((knownRepo) => knownRepo !== repo)) return null

  type GithubRepo = {
    private: unknown
    full_name: string
    html_url: string
    pushed_at: string | null
    default_branch: string | null
    homepage?: string | null
  }

  type GithubRelease = { tag_name: string; html_url: string }

  const data = await fetchGithub<GithubRepo>(repo, mode)

  // An authenticated GitHub response can include private repositories.
  // Only explicitly public repository data can enter the static/public cache.
  if (data?.private !== false) return null

  const release = await fetchGithub<GithubRelease>(`${repo}/releases/latest`, mode)

  return {
    fullName: data.full_name,
    url: data.html_url,
    pushedAt: data.pushed_at,
    defaultBranch: data.default_branch,
    homepage: data.homepage ?? null,
    latestRelease: release ? { tag: release.tag_name, url: release.html_url } : null
  }
}

export const getNowGithubProjects = async (): Promise<NowGithubProjectsResponse> =>
  Object.fromEntries(
    await Promise.all(
      NOW_PROJECT_REPOS.map(async (repo) => [repo, await getNowGithubProject(repo)] as const)
    )
  )
