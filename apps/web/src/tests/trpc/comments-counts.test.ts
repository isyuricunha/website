import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@isyuricunha/env', () => {
  return {
    flags: {
      comment: false,
      auth: false,
      stats: false,
      spotify: false,
      spotifyImport: false,
      gemini: false,
      analytics: false,
      guestbookNotification: false,
      likeButton: false,
      turnstile: false
    },
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://user:pass@localhost:5432/test',
      UPSTASH_REDIS_REST_URL: 'https://example.com',
      UPSTASH_REDIS_REST_TOKEN: 'token',
      RESEND_API_KEY: 'token'
    }
  }
})

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn()
  }
}))

vi.mock('@/lib/auth', () => ({
  getSession: vi.fn(async () => null)
}))

vi.mock('content-collections', () => ({ allPosts: [] }))
vi.mock('@isyuricunha/kv', () => ({
  ratelimit: { limit: vi.fn(async () => ({ success: true })) }
}))
vi.mock('@/lib/resend', () => ({ resend: {} }))
vi.mock('@/lib/transactional-email', () => ({ sendBestEffortEmail: vi.fn() }))

describe('grouped public comment counts', () => {
  beforeEach(() => vi.resetModules())

  it.each([
    [
      { comments: 3, replies: 7 },
      { comments: 3, replies: 7, total: 10 }
    ],
    [
      { comments: 0, replies: 0 },
      { comments: 0, replies: 0, total: 0 }
    ]
  ])('returns counts and total from a single select', async (row, expected) => {
    const { commentsRouter } = await import('@/trpc/routers/comments')
    const where = vi.fn(async () => [row])
    const select = vi.fn(() => ({ from: () => ({ where }) }))
    const caller = commentsRouter.createCaller({
      db: { select },
      headers: new Headers({ 'x-vercel-forwarded-for': '203.0.113.10' })
    } as unknown as Parameters<typeof commentsRouter.createCaller>[0])

    await expect(caller.getCounts({ slug: 'hello' })).resolves.toEqual(expected)
    expect(select).toHaveBeenCalledTimes(1)
    expect(where).toHaveBeenCalledTimes(1)
  })
})
