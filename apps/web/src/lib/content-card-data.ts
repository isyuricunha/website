import type { Post, Project } from 'content-collections'

// Explicit projections at the server/client boundary: Pick alone would
// change the type but still serialize the complete MDX source and code.
export type PostCardData = Pick<
  Post,
  'slug' | 'title' | 'summary' | 'date' | 'featured' | 'category' | 'tags' | 'readingTime'
>

export function toPostCardData(post: PostCardData): PostCardData {
  const { slug, title, summary, date, featured, category, tags, readingTime } = post
  return { slug, title, summary, date, featured, category, tags, readingTime }
}

export type ProjectCardData = Pick<
  Project,
  | 'slug'
  | 'name'
  | 'description'
  | 'techstack'
  | 'homepage'
  | 'github'
  | 'repository'
  | 'status'
  | 'category'
  | 'featured'
  | 'startDate'
  | 'endDate'
>

export function toProjectCardData(project: ProjectCardData): ProjectCardData {
  const {
    slug,
    name,
    description,
    techstack,
    homepage,
    github,
    repository,
    status,
    category,
    featured,
    startDate,
    endDate
  } = project
  return {
    slug,
    name,
    description,
    techstack,
    homepage,
    github,
    repository,
    status,
    category,
    featured,
    startDate,
    endDate
  }
}

export type PostContextData = Pick<Post, 'slug' | 'title' | 'date' | 'modifiedTime'>

export function toPostContextData(post: PostContextData): PostContextData {
  const { slug, title, date, modifiedTime } = post
  return { slug, title, date, modifiedTime }
}
