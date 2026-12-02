import type { Metadata } from 'next'
import { allProjects } from 'content-collections'

import { i18n } from '@isyuricunha/i18n/config'
import { getTranslations, setRequestLocale } from '@isyuricunha/i18n/server'

import AboutMe from '@/components/home/about-me'
import GetInTouch from '@/components/home/get-in-touch'
import Orbita, { type OrbitaScene } from '@/components/home/orbita'
import LatestArticles from '@/components/home/latest-articles'
import SelectedProjects from '@/components/home/selected-projects'
import AnnouncementBanner from '@/components/announcement-banner'
import RecentlyUpdated from '@/components/recently-updated'
import NewsletterSignup from '@/components/newsletter-signup'
import { build_alternates } from '@/lib/seo'

type PageProps = {
  params: Promise<{
    locale: string
  }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export const generateStaticParams = (): Array<{ locale: string }> => {
  return i18n.locales.map((locale) => ({ locale }))
}

export const generateMetadata = async (props: PageProps): Promise<Metadata> => {
  const { locale } = await props.params

  return {
    alternates: build_alternates({ slug: '', locale })
  }
}

const Page = async (props: PageProps) => {
  const { locale } = await props.params
  setRequestLocale(locale)

  const t = await getTranslations({ locale })
  const featured = (slug: 'yupomo' | 'gitflect'): OrbitaScene => {
    const project = allProjects.find((item) => item.slug === slug && item.locale === locale)
    const name = project?.name ?? (slug === 'yupomo' ? 'YuPomo' : 'Gitflect')
    return {
      key: slug,
      title: name,
      label: t(`orbita.${slug}`),
      description: project?.description ?? '',
      href: project ? `/projects/${slug}` : '/projects',
      action: t('orbita.project', { name })
    }
  }
  const intro = {
    key: 'inicio',
    title: t('layout.home'),
    label: t('homepage.hero.location-timezone'),
    description: t('metadata.site-description'),
    href: '/projects',
    action: t('homepage.hero.view-projects')
  }

  return (
    <>
      <div className='mb-6'>
        <AnnouncementBanner />
      </div>
      <Orbita
        scenes={[intro, featured('yupomo'), featured('gitflect')]}
        galleryLabel={t('orbita.gallery')}
        pauseLabel={t('orbita.pause')}
        resumeLabel={t('orbita.resume')}
      />
      <SelectedProjects />
      <AboutMe />
      <LatestArticles />

      <div className='mb-16 grid grid-cols-1 gap-8 lg:grid-cols-2'>
        <RecentlyUpdated />
        <NewsletterSignup />
      </div>

      <GetInTouch />
    </>
  )
}

export default Page
