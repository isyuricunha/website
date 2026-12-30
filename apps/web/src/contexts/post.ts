import type { PostContextData } from '@/lib/content-card-data'

import { createContext, use } from 'react'

type PostContext = PostContextData

const Context = createContext<PostContext | undefined>(undefined)
Context.displayName = 'PostContext'

export const usePostContext = () => {
  const context = use(Context)

  if (!context) {
    throw new Error('usePostContext must be used within a PostProvider')
  }

  return context
}

export const PostProvider = Context.Provider
