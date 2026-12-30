import type { Metadata, ResolvingMetadata } from 'next'

import { allDocs } from 'content-collections'
import { notFound } from 'next/navigation'

import Mdx from '@/components/mdx'

import DocsNavigation from './docs-navigation'
import EditOnGitHub from './edit-on-github'
import LinkBadges from './link-badges'

type PageProps = {
  params: Promise<{
    slug?: string[]
  }>
}

const getDoc = (params: Awaited<PageProps['params']>) => {
  const slug = params.slug?.join('/') ?? ''
  const doc = allDocs.find((d) => d.slug === slug)

  if (!doc) return null

  return doc
}

export const dynamicParams = false

export const generateStaticParams = (): Array<{ slug: string[] }> => {
  return allDocs.map((doc) => ({
    slug: doc.slug ? doc.slug.split('/') : []
  }))
}

export const generateMetadata = async (
  props: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const params = await props.params

  const doc = getDoc(params)

  if (!doc) {
    return {}
  }

  const { title, description } = doc
  const previousTwitter = (await parent).twitter ?? {}
  const previousOpenGraph = (await parent).openGraph ?? {}
  const url = `/${doc.slug}`

  return {
    title: title,
    description: description,
    alternates: {
      canonical: url
    },
    openGraph: {
      ...previousOpenGraph,
      url,
      title: title,
      description: description
    },
    twitter: {
      ...previousTwitter,
      title: title,
      description: description
    }
  }
}

const Page = async (props: PageProps) => {
  const params = await props.params

  const doc = getDoc(params)

  if (!doc) {
    notFound()
  }

  const { title, description, link, code, _meta } = doc

  const hasLinks = link?.doc !== undefined || link?.api !== undefined

  return (
    <div className='space-y-12'>
      <div className='space-y-4 border-b-[0.5px] border-[var(--border-faint)] pb-10'>
        <span className='label-mono'>Documentation</span>
        <h1 className='relative text-[clamp(32px,4vw,48px)] font-medium tracking-tighter'>
          {title}
        </h1>
        <p className='text-text-secondary max-w-2xl text-[15px] leading-relaxed'>{description}</p>
        {hasLinks ? <LinkBadges {...link} /> : null}
      </div>
      <Mdx className='my-12' code={code} />
      <EditOnGitHub filePath={_meta.filePath} />
      <DocsNavigation />
    </div>
  )
}

export default Page
