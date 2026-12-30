import { getNowGithubProjects } from '@/lib/now-github-projects'

export const dynamic = 'force-static'
export const revalidate = 3600

export const GET = async () => Response.json(await getNowGithubProjects())
