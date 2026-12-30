import type { NextRequest, NextResponse } from 'next/server'
import type { LocalizedContentSlugs } from './localized-content-slugs'

const STATIC_NOT_FOUND_SEGMENT = '404'

const protectedRoots = new Set([
  '_next',
  '_vercel',
  'api',
  'og',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'rss.xml',
  'llms.txt',
  'sw.js'
])

/** Rewrite only document requests proven absent by build-time route discovery.
RSC requests, ambiguous encodings and dynamic/user-specific families keep
Next's existing routing so the normal App Router semantics remain intact.
*/
export function getStaticNotFoundUrl(
  request: NextRequest,
  response: NextResponse,
  locales: readonly string[],
  routeRoots: readonly string[] | null,
  contentSlugs: LocalizedContentSlugs = {}
): URL | null {
  if (!response.ok || !['GET', 'HEAD'].includes(request.method)) return null

  const url = new URL(response.headers.get('x-middleware-rewrite') || request.url)
  const segments = url.pathname.split('/')
  const [, locale, rawRoot, rawSlug] = segments
  if (!locale || !rawRoot || !locales.includes(locale)) return null

  let root: string
  try {
    root = decodeURIComponent(rawRoot).toLowerCase()
  } catch {
    return null
  }
  if (root === '.' || root === '..' || root.includes('/') || root.includes('\\')) return null

  const isInternalPage = root === STATIC_NOT_FOUND_SEGMENT
  // Match only exact, simple canonical content slugs. Do not decode a slug,
  // guess aliases, or shadow any new nested routes under these families.
  const knownContentSlugs = contentSlugs[locale]?.[root]
  const isMissingContentSlug =
    rawRoot === root &&
    segments.length === 4 &&
    rawSlug !== undefined &&
    /^[a-z0-9][a-z0-9_-]*$/i.test(rawSlug) &&
    Array.isArray(knownContentSlugs) &&
    !knownContentSlugs.includes(rawSlug)
  if (
    !isInternalPage &&
    (!routeRoots ||
      protectedRoots.has(root) ||
      (!isMissingContentSlug && routeRoots.includes(root)) ||
      request.headers.has('rsc') ||
      request.headers.has('next-router-state-tree') ||
      request.headers.has('next-router-prefetch') ||
      request.headers.has('next-router-segment-prefetch') ||
      url.searchParams.has('_rsc'))
  )
    return null
  url.pathname = `/${locale}/${STATIC_NOT_FOUND_SEGMENT}`
  return url
}
