import type { NextConfig } from 'next'
import path from 'node:path'

import { discoverLocalizedRouteRoots } from './src/lib/localized-route-roots'
import { discoverLocalizedContentSlugs } from './src/lib/localized-content-slugs'

import { env } from '@isyuricunha/env'

import { withContentCollections } from '@content-collections/next'
import bundleAnalyzer from '@next/bundle-analyzer'
import { NextConfigHeaders } from '@isyuricunha/shared'
import createNextIntlPlugin from 'next-intl/plugin'
import ReactComponentName from 'react-scan/react-component-name/webpack'

const withNextIntl = createNextIntlPlugin()

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
})

const config: NextConfig = {
  // Keep Vercel's native build unchanged; opt in only from the local builder.
  ...(process.env.WEBSITE_STANDALONE === '1' && {
    output: 'standalone',
    outputFileTracingRoot: path.resolve(import.meta.dirname, '../..')
  }),
  env: {
    LOCALIZED_ROUTE_ROOTS: JSON.stringify(
      discoverLocalizedRouteRoots(path.resolve('src/app'), path.resolve('public'))
    ),
    LOCALIZED_CONTENT_SLUGS: JSON.stringify(
      discoverLocalizedContentSlugs(
        path.resolve('src/content'),
        path.resolve('src/app/[locale]/(main)')
      )
    )
  },

  // Configure additional trusted development hostnames locally, never in source.
  allowedDevOrigins: (process.env.WEBSITE_DEV_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  // generated agent rule files are noise in a two-maintainer repo
  agentRules: false,

  experimental: {
    agentUpgrade: 'security',
    optimizePackageImports: ['shiki']
  },

  typescript: {
    ignoreBuildErrors: false
  },

  transpilePackages: ['@isyuricunha/*'],

  images: {
    qualities: [25, 50, 75, 85, 100],
    remotePatterns: [
      ...(() => {
        if (!env.R2_PUBLIC_BASE_URL) return []

        try {
          const url = new URL(env.R2_PUBLIC_BASE_URL)
          let protocol: 'http' | 'https' | null = null
          if (url.protocol === 'http:') protocol = 'http'
          else if (url.protocol === 'https:') protocol = 'https'

          if (!protocol) return []

          return [
            {
              protocol,
              hostname: url.hostname
            } as const
          ]
        } catch {
          return []
        }
      })(),
      {
        protocol: 'https',
        hostname: 'last.fm'
      },
      {
        protocol: 'https',
        hostname: 'lastfm.freetls.fastly.net'
      },
      {
        // Last.fm's image CDN serves covers from lastfm-img.* — without this,
        // /_next/image returns 400 for every music cover on /music.
        protocol: 'https',
        hostname: 'lastfm-img.freetls.fastly.net'
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com'
      },
      {
        protocol: 'https',
        hostname: 'randomuser.me'
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc'
      },
      {
        protocol: 'https',
        hostname: '**.googleusercontent.com'
      },
      {
        protocol: 'https',
        hostname: 'i.scdn.co'
      },
      {
        protocol: 'https',
        hostname: 'mosaic.scdn.co'
      },
      {
        protocol: 'https',
        hostname: 'wrapped-images.spotifycdn.com'
      },
      {
        protocol: 'https',
        hostname: 'seeded-session-images.scdn.co'
      },
      {
        protocol: 'https',
        hostname: 'thisis-images.spotifycdn.com'
      },
      {
        protocol: 'https',
        hostname: 'image-cdn-fa.spotifycdn.com'
      },
      {
        protocol: 'https',
        hostname: 'image-cdn-*.spotifycdn.com'
      },
      {
        protocol: 'https',
        hostname: '*.spotifycdn.com'
      },
      {
        protocol: 'https',
        hostname: '*.scdn.co'
      }
    ]
  },

  async redirects() {
    return [
      {
        source: '/pc-specs',
        destination: '/uses',
        permanent: true
      },
      {
        source: '/atom',
        destination: '/rss.xml',
        permanent: true
      },
      {
        source: '/feed',
        destination: '/rss.xml',
        permanent: true
      },
      {
        source: '/feed.xml',
        destination: '/rss.xml',
        permanent: true
      },
      {
        source: '/rss',
        destination: '/rss.xml',
        permanent: true
      }
    ]
  },

  async headers() {
    return NextConfigHeaders
  },

  webpack: (c) => {
    if (process.env.NODE_ENV === 'development' && process.env.REACT_SCAN_MONITOR_API_KEY) {
      c.plugins.push(ReactComponentName({}))
    }

    return c
  }
}

export default withContentCollections(withNextIntl(withBundleAnalyzer(config)))
