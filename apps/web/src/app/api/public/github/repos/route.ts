import { fetchPublicGithubRepos } from '@/lib/public-github-repos'
import type { PublicGithubReposResponse } from '@/lib/public-github-data'

export const dynamic = 'force-static'
export const revalidate = 3600

export const GET = async () => {
  const data: PublicGithubReposResponse = { repos: await fetchPublicGithubRepos() }

  return Response.json(data)
}
