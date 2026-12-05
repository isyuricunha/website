import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import CommentReply from '@/components/comments/comment-reply'

/*
 * The optimistic reply flow cancels the in-flight comments list before writing
 * the optimistic page. That list is an INFINITE query, whose cache entries carry
 * type 'infinite'; a plain queryFilter matches none of them, so an in-flight
 * fetch could still overwrite the optimistic update. These tests pin the cancel
 * to the infinite filter so the codemod mistake cannot come back.
 */

const fns = vi.hoisted(() => ({
  cancelQueries: vi.fn(),
  getQueryData: vi.fn(),
  setQueryData: vi.fn(),
  invalidateQueries: vi.fn(),
  queryFilter: vi.fn(() => ({ type: 'query' })),
  infiniteQueryFilter: vi.fn(() => ({ type: 'infinite' })),
  infiniteQueryKey: vi.fn((key: unknown) => ['infinite', key]),
  pathFilter: vi.fn(() => ({ path: ['comments'] })),
  mutationOpts: [] as Array<Record<string, unknown>>
}))

vi.mock('@/trpc/react', () => ({
  useTRPC: () => ({
    comments: {
      post: {
        mutationOptions: (opts: Record<string, unknown>) => {
          fns.mutationOpts.push(opts)
          return {}
        }
      },
      getInfiniteComments: {
        queryFilter: fns.queryFilter,
        infiniteQueryFilter: fns.infiniteQueryFilter,
        infiniteQueryKey: fns.infiniteQueryKey
      },
      pathFilter: fns.pathFilter
    }
  })
}))

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>()
  return {
    ...actual,
    useQueryClient: () => ({
      cancelQueries: fns.cancelQueries,
      getQueryData: fns.getQueryData,
      setQueryData: fns.setQueryData,
      invalidateQueries: fns.invalidateQueries
    }),
    useMutation: () => ({ mutate: vi.fn(), isPending: false })
  }
})

vi.mock('@/contexts/comment', () => ({
  useCommentContext: () => ({
    comment: { id: 'comment-1', replies: 3 },
    setIsReplying: vi.fn()
  })
}))

vi.mock('@/contexts/comments', () => ({
  useCommentsContext: () => ({ slug: 'hello-world', sort: 'newest' })
}))

vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: { user: { id: 'user-1' } } })
}))

vi.mock('@isyuricunha/i18n/client', () => ({
  useTranslations: () => (key: string) => key
}))

vi.mock('@/components/comments/comment-editor', () => ({
  default: () => null
}))

describe('<CommentReply /> optimistic cancel', () => {
  beforeEach(() => {
    fns.cancelQueries.mockClear()
    fns.setQueryData.mockClear()
    fns.queryFilter.mockClear()
    fns.infiniteQueryFilter.mockClear()
    fns.infiniteQueryKey.mockClear()
    fns.mutationOpts.length = 0
  })

  it('cancels the in-flight infinite comments list with the infinite filter', async () => {
    render(<CommentReply />)

    const opts = fns.mutationOpts[0]
    expect(opts).toBeDefined()
    const onMutate = opts?.['onMutate'] as (() => Promise<unknown>) | undefined
    expect(onMutate).toBeDefined()

    await onMutate?.()

    // The list is an infinite query: cancelling with a query filter would
    // match zero cache entries and leave the in-flight fetch alive.
    expect(fns.queryFilter).not.toHaveBeenCalled()
    expect(fns.infiniteQueryFilter).toHaveBeenCalledWith({ slug: 'hello-world', sort: 'newest' })
    expect(fns.cancelQueries).toHaveBeenCalledWith(fns.infiniteQueryFilter.mock.results[0]?.value)

    // The optimistic write targets the infinite query key as well.
    expect(fns.setQueryData).toHaveBeenCalledWith(
      fns.infiniteQueryKey.mock.results[0]?.value,
      expect.any(Function)
    )
  })
})
