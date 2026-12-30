import { describe, expect, it } from 'vitest'

import { toPostCardData, toPostContextData, toProjectCardData } from '@/lib/content-card-data'

const post = {
  slug: 'example',
  title: 'Title',
  summary: 'Summary',
  date: '2026-01-01',
  modifiedTime: '2026-02-01',
  featured: true,
  category: 'Tech',
  tags: ['one'],
  readingTime: 5,
  locale: 'en',
  content: 'RAW_MDX',
  code: 'COMPILED_MDX',
  toc: [{ title: 'Heading' }]
}

const project = {
  slug: 'project',
  name: 'Project',
  description: 'Description',
  techstack: ['TypeScript'],
  homepage: 'https://example.com',
  github: 'https://github.com/example/project',
  repository: 'https://github.com/example/project',
  status: 'active' as const,
  featured: true,
  category: 'OSS',
  startDate: '2025-01-01',
  endDate: undefined,
  locale: 'en',
  content: 'RAW_MDX',
  code: 'COMPILED_MDX',
  toc: []
}

describe('content data sent to client components', () => {
  it('retains every blog card/filter field without serializing MDX', () => {
    expect(toPostCardData(post)).toEqual({
      slug: post.slug,
      title: post.title,
      summary: post.summary,
      date: post.date,
      featured: post.featured,
      category: post.category,
      tags: post.tags,
      readingTime: post.readingTime
    })
  })

  it('retains only the fields used by the article header and footer', () => {
    expect(toPostContextData(post)).toEqual({
      slug: post.slug,
      title: post.title,
      date: post.date,
      modifiedTime: post.modifiedTime
    })
  })

  it('retains project filter, card and link fields without serializing MDX', () => {
    expect(toProjectCardData(project)).toEqual({
      slug: project.slug,
      name: project.name,
      description: project.description,
      techstack: project.techstack,
      homepage: project.homepage,
      github: project.github,
      repository: project.repository,
      status: project.status,
      category: project.category,
      featured: project.featured,
      startDate: project.startDate,
      endDate: project.endDate
    })
  })
})
