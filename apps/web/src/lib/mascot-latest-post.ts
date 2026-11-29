import { i18n } from '@isyuricunha/i18n/config'
import { allPosts } from 'content-collections'

export const getLatestMascotPost = (requested: string | null) => {
  const locale = (i18n.locales as readonly string[]).includes(requested ?? '')
    ? requested
    : i18n.defaultLocale
  const latest = allPosts
    .filter((post) => post.locale === locale)
    .toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]

  return { post: latest ? { slug: latest.slug, title: latest.title, date: latest.date } : null }
}
