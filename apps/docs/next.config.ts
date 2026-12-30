import type { NextConfig } from 'next'

import { withContentCollections } from '@content-collections/next'
import bundleAnalyzer from '@next/bundle-analyzer'

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
})

const config: NextConfig = {
  output: 'export',
  experimental: {
    optimizePackageImports: ['shiki']
  },

  typescript: {
    ignoreBuildErrors: false
  },

  // Static exports have no Next.js image-optimization server.
  images: { unoptimized: true },

  // Hosting headers and redirects are declared in vercel.json for the static export.
  transpilePackages: ['@isyuricunha/*']
}

export default withContentCollections(withBundleAnalyzer(config))
