'use client'

import type { AppRouter } from './root'
import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import {
  TRPCClientError,
  loggerLink,
  unstable_httpBatchStreamLink,
  createTRPCClient
} from '@trpc/client'
import { env } from '@isyuricunha/env'
import { useMemo } from 'react'
import { SuperJSON } from 'superjson'
import { shouldRetryQuery } from './query-policy'
import { createTRPCContext } from '@trpc/tanstack-react-query'

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        retry: shouldRetryQuery
      }
    }
  })

let browserQueryClient: QueryClient | undefined

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return ''
  if (env.NEXT_PUBLIC_WEBSITE_URL) return env.NEXT_PUBLIC_WEBSITE_URL
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL}`
  return 'http://localhost:3000'
}

const getQueryClient = () => {
  // On the server, always create a new QueryClient per request — sharing one
  // across requests would leak data between users.
  if (typeof window === 'undefined') {
    return createQueryClient()
  }

  // In the browser, reuse a single QueryClient across re-renders/navigations.
  // This module-level singleton is only read/written from inside this
  // function (never during render itself), matching tRPC's own documented
  // setup for the Next.js App Router.
  // eslint-disable-next-line unicorn/no-top-level-assignment-in-function, @eslint-react/globals -- documented tRPC/Next.js App Router singleton pattern: https://trpc.io/docs/client/tanstack-react-query/setup#3-create-trpc-hooks
  browserQueryClient ??= createQueryClient()
  return browserQueryClient
}

const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>()

export { useTRPC }

export type RouterInputs = inferRouterInputs<AppRouter>
export type RouterOutputs = inferRouterOutputs<AppRouter>

type TRPCReactProviderProps = {
  children: React.ReactNode
}

export const TRPCReactProvider = (props: TRPCReactProviderProps) => {
  const { children } = props
  const queryClient = getQueryClient()

  const trpcClient = useMemo(
    () =>
      createTRPCClient<AppRouter>({
        links: [
          loggerLink({
            enabled: (op) =>
              env.NODE_ENV === 'development' ||
              (op.direction === 'down' && op.result instanceof Error),
            logger: (op) => {
              const label = `[tRPC] ${op.type} ${op.path}`
              if (op.direction === 'down' && op.result instanceof Error) {
                const status =
                  op.result instanceof TRPCClientError ? op.result.data?.httpStatus : undefined
                if (status === 429 || status === 503) {
                  console.warn(label, status, op.result.message)
                } else {
                  console.error(label, op.result)
                }
              } else if (env.NODE_ENV === 'development') {
                console.debug(label, op.direction)
              }
            }
          }),
          unstable_httpBatchStreamLink({
            transformer: SuperJSON,
            url: `${getBaseUrl()}/api/trpc`,
            headers: () => {
              const headers = new Headers()
              headers.set('x-trpc-source', 'nextjs-react')

              if (typeof document !== 'undefined') {
                const current_locale = document.documentElement?.lang
                if (current_locale) {
                  headers.set('x-locale', current_locale)
                }
              }

              return headers
            }
          })
        ]
      }),
    []
  )

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
        {env.NODE_ENV === 'development' &&
          process.env.NEXT_PUBLIC_REACT_QUERY_DEVTOOLS === 'true' && (
            <ReactQueryDevtools buttonPosition='top-left' />
          )}
      </TRPCProvider>
    </QueryClientProvider>
  )
}
