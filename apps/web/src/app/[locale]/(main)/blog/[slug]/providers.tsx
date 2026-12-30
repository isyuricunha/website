'use client'

import type { PostContextData } from '@/lib/content-card-data'

import { PostProvider } from '@/contexts/post'

type ProvidersProps = {
  children: React.ReactNode
  post: PostContextData
}

const Providers = (props: ProvidersProps) => {
  const { children, post } = props

  return <PostProvider value={post}>{children}</PostProvider>
}

export default Providers
