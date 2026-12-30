<div align="center">

# yuricunha.com

Personal website, documentation site and shared package workspace.

[![License](https://img.shields.io/badge/license-AGPL--3.0-blue)](./license.md)
[![Node](https://img.shields.io/badge/Node.js-%3E%3D24-339933?logo=node.js&logoColor=white)](.nvmrc)
[![pnpm](https://img.shields.io/badge/pnpm-12.3.4-F69220?logo=pnpm&logoColor=white)](package.json)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](apps/web)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Vercel](https://img.shields.io/badge/deployed%20on-Vercel-black?logo=vercel&logoColor=white)](https://yuricunha.com)

**[Website](https://yuricunha.com)** · **[Docs](https://docs.yuricunha.com)**

</div>

## Notice

Please use your own AI/mascot name, model and provider credentials when adapting this project.

## Table of contents

- [Project overview](#project-overview)
- [Features](#features)
- [Repository layout](#repository-layout)
- [Tech stack](#tech-stack)
- [Local development](#local-development)
- [Environment variables](#environment-variables)
- [Localization and translation](#localization-and-translation)
- [SEO and indexing](#seo-and-indexing)
- [Scripts](#scripts)
- [Validation](#validation)
- [Maintenance](#maintenance)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)
- [Credits](#credits)
- [Contact](#contact)

## Project overview

This is the source code for my personal website, docs app and shared package workspace.

The repository is organized as a monorepo (Turbo + pnpm) so that the main app and internal packages can evolve together.

## Features

- Localized portfolio, blog, projects, snippets, about, music, contact and sitemap pages.
- Rolling 12-month recap page aggregating Last.fm, WakaTime and site stats.
- Authenticated admin area covering content, users, security, monitoring, communication and operational workflows.
- Layered abuse protection: platform-trusted client IP extraction, fail-closed Upstash rate limiting, server-side Turnstile verification and newsletter double opt-in.
- Hardened Content-Security-Policy in report-only mode, with `unsafe-eval` removed from the policy.
- Cursor-inspired warm visual system shared between the website and docs app.
- MDX content collections for blog posts, project pages, snippets and docs.
- SEO surfaces for search engines and LLM crawlers: `sitemap.xml`, `robots.txt`, `rss.xml`, locale RSS feeds and `llms.txt`.
- Dev-only OpenAI-compatible translation generator for adding new locales locally.

## Repository layout

```text
apps/
  web/        main website (Next.js App Router)
  docs/       documentation site (docs.yuricunha.com)
packages/
  db/         database access (Drizzle)
  emails/     email templates (React Email)
  env/        validated environment variables
  eslint-config/  shared ESLint config
  i18n/       internationalization
  kv/         Upstash Redis client, rate limiters and fail-closed wrapper
  mdx-plugins/  rehype/remark MDX plugins and the shared Shiki theme
  prettier-config/  shared Prettier config
  prettier-plugin-package-json/  Prettier plugin for package.json files
  shared/     shared constants and helpers
  tsconfig/   shared TypeScript config
  utils/      shared utilities
scripts/
  translate-site.mjs  OpenAI-compatible locale translation generator
  vercel-ignore.js    Vercel ignore command
  clean-cache.mjs     Turborepo cache cleaner
```

The website and docs share the [local YuTheme primitives](packages/ui/styles/README.md) in `packages/ui`. Product-specific components live in each app.

## Tech stack

| Layer         | Technology                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| Monorepo      | Turborepo + pnpm                                                             |
| Web           | Next.js App Router, React, TypeScript                                        |
| API           | tRPC                                                                         |
| Database      | PostgreSQL, Drizzle ORM                                                      |
| Auth          | better-auth                                                                  |
| Rate limiting | Upstash Redis sliding windows with a fail-closed wrapper (`@isyuricunha/kv`) |
| Email         | React Email, Resend                                                          |
| i18n          | next-intl (localized routes under `apps/web/src/app/[locale]`)               |
| Content       | content-collections + MDX                                                    |
| Styling       | Tailwind CSS v4 and [YuTheme Dark](packages/ui/styles/README.md)             |
| Testing       | Vitest (unit), Playwright (e2e)                                              |
| Hosting       | Vercel                                                                       |

### Versions

Core tooling:

- Node.js: `>=24` (see `package.json#engines.node` and `.nvmrc`)
- pnpm: `12.3.4` (see `package.json#packageManager`)
- TypeScript: `7.0.2` compiler via the official side-by-side aliases (`tsc` from `@typescript/native`, while the `typescript` module serves the 6.0.x API that typescript-eslint and Next build-time checking consume)
- Turbo: `^2.11.13`
- Vitest: `^5.1.2`
- ESLint: `^10.15.0`
- Prettier: `^3.10.1`

Web apps:

- Next.js: `16.4.6`
- React: `19.3.1`
- Zod: `4.6.7`
- tRPC: `11.31.6` (client/server; `@trpc/react-query` stays at 11.28.5, the newest non-deprecated release)
- TanStack React Query: `^5.108.4`
- better-auth: `1.7.28`
- TailwindCSS: `^4.3.5`

To list all installed versions in the workspace:

```bash
pnpm -r list --depth 0
```

## Local development

### Prerequisites

- Node.js (aligned with `.nvmrc`)
- pnpm
- PostgreSQL (or a compatible managed provider)

### Setup

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Create your local env file

   ```bash
   cp .env.example .env.local
   ```

3. Initialize the database (optional, if you need DB features locally)

   ```bash
   pnpm db:migrate
   ```

4. Start the dev servers

   ```bash
   pnpm dev
   ```

## Environment variables

Environment variables are documented in `.env.example`.

The canonical schema is defined in `packages/env/src/index.ts`.

For production URLs (used in emails, canonical links, etc.), set:

```env
NEXT_PUBLIC_WEBSITE_URL="https://yuricunha.com"
```

## Localization and translation

Supported locales are defined in `packages/i18n/src/config.ts`. Message files live in `packages/i18n/src/messages`.

The local translation generator can create a new locale from an OpenAI-compatible endpoint. It is designed for developer machines and refuses production/Vercel environments.

Required local variables:

```env
OPENAI_COMPATIBLE_BASE_URL="https://provider.example/v1"
OPENAI_COMPATIBLE_API_KEY="..."
OPENAI_COMPATIBLE_MODEL="model-name"
```

Plan a translation without writing files:

```bash
pnpm translate:site -- --target es --dry-run
```

Use smaller batches for slower or timeout-prone models:

```bash
pnpm translate:site -- --target es --batch-size small
pnpm translate:site -- --target es --batch-size medium
pnpm translate:site -- --target es --batch-size large
```

`jp` resolves to `ja`; `cn` and `zh` resolve to `zh-CN`.

## SEO and indexing

The site exposes:

```text
/sitemap.xml
/robots.txt
/rss.xml
/llms.txt
/<locale>/rss.xml
```

Admin, API and password-reset surfaces are marked as non-indexable. Public content pages provide canonical metadata, locale alternates, Open Graph/Twitter data and structured data where applicable.

## Scripts

| Task                                      | Command                                        |
| ----------------------------------------- | ---------------------------------------------- |
| Dev servers                               | `pnpm dev`                                     |
| Web app only                              | `pnpm dev:web`                                 |
| Docs app only                             | `pnpm dev:docs`                                |
| Build everything                          | `pnpm build`                                   |
| Build MDX content                         | `pnpm build:mdx`                               |
| Lint                                      | `pnpm lint`                                    |
| Type check                                | `pnpm type-check`                              |
| Format check / write                      | `pnpm format:check` / `pnpm format:write`      |
| Unit tests                                | `pnpm test:unit`                               |
| E2E tests                                 | `pnpm test:e2e`                                |
| Unused exports check                      | `pnpm check:knip`                              |
| Full check (lint + types + format + knip) | `pnpm check:all`                               |
| Translation generator                     | `pnpm translate:site -- --target es --dry-run` |

Database tasks:

```bash
pnpm db:check
pnpm db:generate
pnpm db:migrate
pnpm db:push
pnpm db:seed
pnpm db:studio
```

## Validation

Run this sequence before committing:

```bash
pnpm build:mdx
pnpm check
pnpm test:unit
```

The docs build exports HTML, assets, sitemap, robots and llms.txt into `apps/docs/out/`. Use `pnpm dev:docs` for interactive development. For the built version, use a static host that supports clean URLs, not `next start`.

For full verification:

```bash
pnpm check:knip
pnpm --filter @isyuricunha/web build
pnpm --filter @isyuricunha/docs build
```

## Maintenance

This repository is actively maintained and dependencies across all apps and packages are updated regularly.

Recommended upgrade workflow:

```bash
pnpm -r up --latest
pnpm install
pnpm build:mdx
pnpm check
pnpm test:unit
pnpm check:knip
pnpm --filter @isyuricunha/web build
pnpm --filter @isyuricunha/docs build
```

If upgrades introduce runtime issues, prefer debugging in development mode (`pnpm dev:web`) to get non-minified React errors. For trusted remote development, set `WEBSITE_DEV_ALLOWED_ORIGINS` in the ignored `apps/web/.env.local` file to a comma-separated list of hostnames (without schemes or ports).

## Deployment

The project deploys on Vercel as two monorepo-aware projects with Node.js 24.x:

- `website-web`: Root Directory `apps/web`, serving `yuricunha.com`
- `website-docs`: Root Directory `apps/docs`, serving `docs.yuricunha.com` from a static Next.js export in `out/` (no runtime functions).

The repository is mirrored across three git sources. GitHub is the primary source, where GitHub Actions CI runs; GitLab is the deploy source connected to Vercel's Git integration:

- **GitHub**: `github.com/isyuricunha/website` (primary source; GitHub Actions CI)
- **GitLab**: `gitlab.com:isyuricunha/website` (deploy source for Vercel)
- **Additional Git mirror**: configure its URL locally; the public repository does not include private infrastructure details.

Push to the configured repositories (set `MIRROR_REMOTE` to the local mirror remote name):

```bash
git push gitlab main
git push origin main
git push "$MIRROR_REMOTE" main
```

Notes:

- Ensure all required environment variables are set; the canonical schema is `packages/env/src/index.ts` and examples live in `.env.example`.
- Vercel builds do not run database migrations. Apply schema changes manually with `pnpm db:migrate` after merging; run the production preflight checklist from the Drizzle recipe (`apps/docs/src/content/recipes/drizzle.mdx`) first.
- Two Vercel cron jobs are defined in `vercel.json`: `/api/cron/alerts` daily at 03:00 UTC and `/api/cron/data-retention` daily at 03:30 UTC.
- If a push does not trigger a deploy, run a manual production deploy from the repository root: `pnpm exec vercel deploy --prod --yes`. Deploying from inside `apps/web` fails because the project Root Directory is `apps/web`.
- Verify the serving revision with endpoint probes and response headers rather than dashboard status alone.

For the temporary self-hosted deployment (Docker, local builds, and Cloudflare Tunnel), see [the self-hosting guide](deploy/selfhost/README.md). Vercel remains the default deployment.

More recipes for operating this workspace live in the docs app: website architecture, abuse protection, Vercel deploy, SEO, translation and validation.

## Troubleshooting

Common browser console messages:

- `Failed to load resource: net::ERR_BLOCKED_BY_CLIENT` typically indicates a browser extension (ad blocker/privacy tooling) is blocking a request.
- Minified React errors in production builds are best debugged by reproducing the issue in development mode.

## Contributing

This is primarily a personal project.

If you want to contribute:

- Open an issue describing the change.
- Keep changes small and focused.
- Prefer tests for non-trivial logic.

## License

Distributed under the [GNU AGPL-3.0](./license.md). See `license.md` for the full text.

## Credits

This project began as an adaptation inspired by Nelson Lai's website and has evolved significantly since then.

Thank you to Nelson for the original inspiration.

## Contact

- **Email**: <me@yuricunha.com>
- **GitHub**: <https://github.com/isyuricunha>
- **Website**: <https://yuricunha.com>
