import type { Metadata, ResolvingMetadata } from 'next'
import type { CollectionPage, WithContext } from 'schema-dts'

import { i18n } from '@isyuricunha/i18n/config'
import { getTranslations, setRequestLocale } from '@isyuricunha/i18n/server'
import { allProjects } from 'content-collections'

import { WorkPreview } from '@/components/brutalist-effects'

import Link from '@/components/link'
import { SITE_URL } from '@/lib/constants'
import { build_alternates } from '@/lib/seo'
import { getLocalizedPath } from '@/utils/get-localized-path'

type PageProps = {
  params: Promise<{
    locale: string
  }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export const revalidate = 3600

export const generateStaticParams = (): Array<{ locale: string }> => {
  return i18n.locales.map((locale) => ({ locale }))
}

export const generateMetadata = async (
  props: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const { locale } = await props.params
  const previousOpenGraph = (await parent).openGraph ?? {}
  const previousTwitter = (await parent).twitter ?? {}
  const t = await getTranslations({ locale, namespace: 'projects' })
  const title = t('title')
  const description = t('description')
  const alternates = build_alternates({ slug: '/projects', locale })
  const fullUrl = `${SITE_URL}${alternates.canonical}`

  return {
    title,
    description,
    alternates,
    openGraph: {
      ...previousOpenGraph,
      url: fullUrl,
      title,
      description
    },
    twitter: {
      ...previousTwitter,
      title,
      description
    }
  }
}

const Page = async (props: PageProps) => {
  const { locale } = await props.params
  setRequestLocale(locale)
  const t = await getTranslations()
  const title = t('projects.title')
  const description = t('projects.description')
  const url = `${SITE_URL}${getLocalizedPath({ slug: '/projects', locale })}`
  const projects = allProjects
    .filter((project) => project.locale === locale)
    .toSorted((a, b) => a.name.localeCompare(b.name))

  const jsonLd: WithContext<CollectionPage> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    name: title,
    description,
    url,
    isPartOf: {
      '@type': 'WebSite',
      name: t('metadata.site-title'),
      url: SITE_URL
    },
    hasPart: projects.map((project) => ({
      '@type': 'SoftwareApplication',
      name: project.name,
      description: project.description,
      url: `${SITE_URL}${getLocalizedPath({ slug: `/projects/${project.slug}`, locale })}`,
      applicationCategory: 'WebApplication'
    }))
  }

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className='bx-page-head'>
        <span className='bx-kicker'>({t('projects.kicker')})</span>
        <h1 className='bx-page-title'>{t('projects.headline')}</h1>
      </header>
      <section className='bx-section'>
        <ul className='bx-work-list'>
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                href={`/projects/${project.slug}`}
                data-cover={`/images/projects/${project.slug}/cover.png`}
              >
                <span className='bx-name'>{project.name}</span>
                <span className='bx-desc'>{project.description}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div id='preview' className='bx-preview' aria-hidden='true'>
          {/* eslint-disable-next-line @next/next/no-img-element -- src is assigned at runtime by WorkPreview; next/image cannot handle a dynamic non-optimized source here */}
          <img alt='' />
        </div>
        <WorkPreview />
      </section>
    </>
  )
}

export default Page
