// Run inside the Debian/Node build container, with website.env loaded by Node.
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const [pnpm, revision, branch = 'selfhost', validate] = process.argv.slice(2)
if (!pnpm || !path.isAbsolute(pnpm)) throw new Error('Expected an absolute pnpm executable path')

const env = {
  ...process.env,
  NODE_ENV: 'production',
  CI: 'false',
  WEBSITE_STANDALONE: '1',
  NEXT_TELEMETRY_DISABLED: '1',
  TURBO_TELEMETRY_DISABLED: '1'
}
// These values describe Vercel, not the self-hosted installation.
delete env.VERCEL
delete env.VERCEL_URL
delete env.VERCEL_ENV
if (revision) {
  env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA = revision
  env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF = branch
}

const result = spawnSync(
  pnpm,
  [
    'exec',
    'turbo',
    'run',
    'build',
    '--filter=@isyuricunha/web',
    '--filter=@isyuricunha/docs',
    '--concurrency=1'
  ],
  { env, stdio: 'inherit' }
)
if (result.error) throw result.error
process.exitCode = result.status ?? 1

if (validate === '1' && result.status === 0) {
  const checks = spawnSync(
    pnpm,
    [
      'exec',
      'vitest',
      'run',
      'apps/web/src/tests/lib/spam-detection.test.ts',
      'apps/web/src/tests/lib/email-plain-text.test.ts',
      'apps/web/src/tests/components/account-deletion-email.test.tsx',
      'apps/web/src/tests/components/auth-email-templates.test.tsx',
      'apps/web/src/tests/lib/transactional-email.test.ts',
      'apps/web/src/tests/lib/resend-service.test.ts',
      'apps/web/src/tests/lib/proxy-static-assets.test.ts',
      'apps/web/src/tests/api/cron-alerts-route.test.ts',
      'apps/web/src/tests/api/cron-data-retention-route.test.ts',
      'apps/web/src/tests/trpc/views-router.test.ts',
      'apps/web/src/tests/trpc/system-router.test.ts'
    ],
    { env: { ...env, NODE_ENV: 'test', CI: 'true', WEBSITE_PROXY_MODE: '' }, stdio: 'inherit' }
  )
  if (checks.error) throw checks.error
  process.exitCode = checks.status ?? 1
}
