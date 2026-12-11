import type { Metadata } from 'next'

import { i18n } from '@isyuricunha/i18n/config'
import { getTranslations, setRequestLocale } from '@isyuricunha/i18n/server'

import AnnouncementBanner from '@/components/announcement-banner'
import BrutalistHero from '@/components/home/brutalist-hero'
import BrutalistMarquee from '@/components/home/brutalist-marquee'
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

const MARQUEE_KEYS = [
  'linux',
  'containers',
  'postgresql',
  'networking',
  'automation',
  'self-hosting',
  'databases'
] as const

const Page = async (props: PageProps) => {
  const { locale } = await props.params
  setRequestLocale(locale)

  const t = await getTranslations({ locale })

  const marquee_items = MARQUEE_KEYS.map((key) => t(`homepage.marquee.${key}`))

  return (
    <>
      <AnnouncementBanner />
      <BrutalistHero role={t('homepage.hero.role')} />
      <BrutalistMarquee items={marquee_items} />
    </>
  )
}

export default Page
