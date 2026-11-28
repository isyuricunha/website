import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  compilers: { css: true },
  ignore: [
    'apps/web/public/sw.js',
    'apps/web/scripts/vercel-ignore.js',
    'apps/web/src/tests/stubs/**',
    'packages/db/src/migrations/**'
  ],
  vitest: {
    config: ['vitest.{config,shared,workspace}.ts']
  },
  ignoreDependencies: ['sharp', '@isyuricunha/tsconfig'],
  workspaces: {
    '.': {
      entry: ['scripts/vercel-ignore.js']
    },
    'apps/docs': {
      entry: [
        'content-collections.ts',
        'src/app/**/*.{ts,tsx}',
        'src/components/demos/**/*.tsx',
        'scripts/vercel-ignore.js'
      ]
    },
    'apps/web': {
      entry: ['content-collections.ts', 'src/app/**/*.{ts,tsx}', 'src/e2e/auth.setup.ts'],
      ignoreDependencies: ['@mistralai/mistralai']
    },
    'packages/ui': {
      entry: ['styles/vendor/typography.css']
    },
    'packages/eslint-config': {
      // @see https://github.com/francoismassart/eslint-plugin-tailwindcss/issues/325
    }
  }
}

export default config
