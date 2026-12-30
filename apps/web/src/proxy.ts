import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { i18nMiddleware } from '@isyuricunha/i18n/middleware'
import { env } from '@isyuricunha/env'
import { i18n } from '@isyuricunha/i18n/config'

import { getStaticNotFoundUrl } from '@/lib/static-not-found-routing'
import type { LocalizedContentSlugs } from '@/lib/localized-content-slugs'

const localizedRouteRoots: string[] | null = JSON.parse(process.env.LOCALIZED_ROUTE_ROOTS ?? 'null')
const localizedContentSlugs: LocalizedContentSlugs = JSON.parse(
  process.env.LOCALIZED_CONTENT_SLUGS ?? '{}'
)

export default function proxy(request: NextRequest) {
  const is_production = env.NODE_ENV === 'production'

  const { pathname, search } = request.nextUrl

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const url = request.nextUrl.clone()
    url.pathname = `/${i18n.defaultLocale}${pathname}`
    url.search = search
    return NextResponse.rewrite(url)
  }

  // Hardening (P3): report-only remains the rollout strategy because the app
  // relies on Next.js inline scripts/styles, which need nonces before
  // enforcement can go live. 'unsafe-eval' was removed: production bundles
  // must not depend on eval, and in report-only mode a violation only writes
  // a report instead of breaking the page. Flipping to 'Content-Security-
  // Policy' (enforce) is the next step once reports are clean.
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' *.yuricunha.com *.umami.is vercel.live va.vercel-scripts.com unpkg.com challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' vercel.live",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data: assets.vercel.com vercel.live",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "connect-src 'self' https: wss:",
    "media-src 'self'",
    "frame-ancestors 'none'",
    'frame-src vercel.live challenges.cloudflare.com',
    "worker-src blob: 'self'"
  ].join('; ')

  let response = i18nMiddleware(request)

  const notFoundUrl = getStaticNotFoundUrl(
    request,
    response,
    i18n.locales,
    localizedRouteRoots,
    localizedContentSlugs
  )
  if (notFoundUrl) {
    response = NextResponse.rewrite(notFoundUrl, { headers: response.headers, status: 404 })
  }

  if (is_production) {
    response.headers.set('Content-Security-Policy-Report-Only', csp)
  }

  return response
}

export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - api (API routes)
   * - .well-known (federation and protocol discovery files)
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - _vercel (Vercel internal)
   * - favicon.ico (favicon file)
   * - folders in public (which resolve to /foldername)
   * - sitemap.xml
   * - robots.txt
   * - rss.xml
   * - llms.txt
   * - sw.js (root service worker from /public, no locale rewrite)
   */
  matcher: [
    '/((?!api|\\.well-known|_next/static|_next/image|_vercel|og|favicon|fonts|images|videos|favicon.ico|sitemap.xml|robots.txt|rss.xml|llms.txt|sw\\.js).*)'
  ]
}
