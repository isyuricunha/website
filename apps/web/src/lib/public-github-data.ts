export const GITHUB_DATA_TTL_SECONDS = 3600

// Fixed, public repository identities. The locale MDX inventory is tested
// against this allowlist; never accept an arbitrary GitHub target from a URL.
export const NOW_PROJECT_REPOS = [
  'isyuricunha/yumusic',
  'isyuricunha/YuPomo',
  'isyuricunha/yue-discord-bot',
  'isyuricunha/website'
] as const

export type PublicGithubRepo = {
  name: string
  description: string | null
  url: string
  stargazersCount: number | null
  language: string | null
}

export type NowGithubProject = {
  fullName: string
  url: string
  pushedAt: string | null
  defaultBranch: string | null
  homepage: string | null
  latestRelease: { tag: string; url: string } | null
}

export type PublicGithubReposResponse = { repos: PublicGithubRepo[] | null }
export type NowGithubProjectsResponse = Record<string, NowGithubProject | null>
