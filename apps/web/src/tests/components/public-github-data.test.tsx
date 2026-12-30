import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useNowGithubProjects, usePublicGithubRepos } from '@/hooks/use-public-github-data'

const NowProbe = () => {
  const query = useNowGithubProjects()
  return <span>{query.isSuccess ? 'now loaded' : 'now loading'}</span>
}

const ReposProbe = () => {
  const query = usePublicGithubRepos()
  return <span>{query.isSuccess ? 'repos loaded' : 'repos loading'}</span>
}

describe('public GitHub data query sharing', () => {
  afterEach(() => vi.restoreAllMocks())

  it('uses one locale-independent HTTP request for multiple now cards', async () => {
    const request = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url) =>
        Response.json(typeof url === 'string' && url.endsWith('/repos') ? { repos: [] } : {})
      )
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <NowProbe />
        <NowProbe />
        <NowProbe />
        <NowProbe />
        <ReposProbe />
      </QueryClientProvider>
    )

    expect(await screen.findAllByText('now loaded')).toHaveLength(4)
    expect(await screen.findByText('repos loaded')).toBeInTheDocument()
    expect(request).toHaveBeenCalledTimes(2)
    expect(request).toHaveBeenCalledWith('/api/public/github/now', { credentials: 'omit' })
    expect(request).toHaveBeenCalledWith('/api/public/github/repos', { credentials: 'omit' })
    client.clear()
  })
})
