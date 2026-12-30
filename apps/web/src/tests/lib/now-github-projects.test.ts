import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getNowGithubProject, getNowGithubProjects } from '@/lib/now-github-projects'
import { NOW_PROJECT_REPOS } from '@/lib/public-github-data'

vi.mock('@isyuricunha/env', () => ({ env: { GITHUB_TOKEN: undefined } }))

const publicRepo = {
  private: false,
  full_name: 'isyuricunha/website',
  html_url: 'https://github.com/isyuricunha/website',
  pushed_at: '2026-12-30T00:00:00Z',
  default_branch: 'main',
  homepage: 'https://yuricunha.com'
}

const jsonResponse = (data: unknown) => Response.json(data)

describe('public now-project data', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('uses a finite allowlist for every localized MDX page', () => {
    let root = process.cwd()
    while (root !== path.parse(root).root && !existsSync(path.join(root, 'turbo.json'))) {
      root = path.dirname(root)
    }
    const directory = path.join(root, 'apps/web/src/content/pages')

    for (const locale of readdirSync(directory)) {
      const page = readFileSync(path.join(directory, locale, 'now.mdx'), 'utf8')
      const repos = Array.from(page.matchAll(/repo=['"]([^'"]+)['"]/g), (match) => match[1] ?? '')
      expect(repos.toSorted((a, b) => a.localeCompare(b))).toEqual(
        [...NOW_PROJECT_REPOS].toSorted((a, b) => a.localeCompare(b))
      )
    }
  })

  it('does not fetch arbitrary or private repositories', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse({ ...publicRepo, private: true }))

    await expect(getNowGithubProject('somebody/secret')).resolves.toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()

    await expect(getNowGithubProject('isyuricunha/website')).resolves.toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringContaining('/releases/'),
      expect.anything()
    )
  })

  it('renders a build snapshot without a revalidation interval and keeps public release fields', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(publicRepo))
      .mockResolvedValueOnce(
        jsonResponse({
          tag_name: 'v1.2.3',
          html_url: 'https://github.com/isyuricunha/website/releases/tag/v1.2.3',
          secret: 'unused'
        })
      )

    await expect(getNowGithubProject('isyuricunha/website', 'build')).resolves.toEqual({
      fullName: publicRepo.full_name,
      url: publicRepo.html_url,
      pushedAt: publicRepo.pushed_at,
      defaultBranch: 'main',
      homepage: publicRepo.homepage,
      latestRelease: {
        tag: 'v1.2.3',
        url: 'https://github.com/isyuricunha/website/releases/tag/v1.2.3'
      }
    })
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ cache: 'force-cache' })
    )
    expect(fetchMock.mock.calls.every(([, options]) => !options?.next)).toBe(true)
  })

  it('refreshes the fixed inventory without a session and tolerates missing releases', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url) =>
        typeof url === 'string' && url.endsWith('/releases/latest')
          ? new Response(null, { status: 404 })
          : jsonResponse(publicRepo)
      )

    const projects = await getNowGithubProjects()
    expect(Object.keys(projects)).toEqual([...NOW_PROJECT_REPOS])
    expect(Object.values(projects).every((project) => project?.latestRelease === null)).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(NOW_PROJECT_REPOS.length * 2)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ next: { revalidate: 3600 } })
    )
  })
})
