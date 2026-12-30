<div align="center">

<img src="apps/web/public/favicon/logo-192x192.png" width="96" height="96" alt="Yuri Cunha logo" />

# yuricunha.com

**A personal corner of the web, built as a production-grade TypeScript monorepo.**

Portfolio, technical writing, interactive experiences, documentation and reusable UI components.

[![Node.js 26](https://img.shields.io/badge/Node.js-26-339933?logo=node.js&logoColor=white)](.nvmrc)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-171717?logo=next.js&logoColor=white)](apps/web)
[![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)](apps/web)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](package.json)
[![pnpm 12](https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white)](package.json)
[![License](https://img.shields.io/badge/license-AGPL--3.0-2A9D8F)](license.md)

**[Website](https://yuricunha.com)** · **[Documentation](https://docs.yuricunha.com)** · **[Tech stack](#tech-stack)** · **[Getting started](#getting-started)**

</div>

## The project

Two applications, one shared workspace.

| Application                    | What it does                                                                                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [**Website**](apps/web)        | The localized personal site, blog, projects, snippets, tools, account experience and administration. Built with the Next.js App Router.            |
| [**Documentation**](apps/docs) | The component library, usage examples and engineering recipes. Built as a static Next.js export that can be served without an application runtime. |

Both applications share [YuTheme](packages/ui/styles/README.md), a consistent dark visual system, reusable UI primitives, typography and motion utilities.

### Highlights

- **Content:** localized MDX articles, projects and snippets, alongside a guestbook, live music insights and a rolling twelve-month recap.
- **Experience:** responsive components, seven supported locales, accessible interactions and shared visual primitives.
- **Application platform:** authenticated user accounts and an administration area for content, moderation, analytics, communications and site configuration.
- **Security:** trusted proxy headers, fail-closed rate limiting, server-side Turnstile verification, newsletter double opt-in and a report-only Content Security Policy.
- **Search and discovery:** canonical URLs, locale alternates, structured data, sitemaps, RSS, robots directives and `llms.txt`.
- **Deployment:** native Vercel support and a lightweight, locally built container deployment with independent web and static documentation services.

## Tech stack

The table lists the principal direct dependencies and tooling in this workspace. Versions are intentionally shown at **major** level only; the exact resolutions live in [`pnpm-lock.yaml`](pnpm-lock.yaml) and the package manifests.

| Area                           | Technologies                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Runtime and workspace**      | Node.js **26**, pnpm **12**, Turborepo **2**                                                                                       |
| **Application framework**      | Next.js **16**, React **19**, TypeScript **7** (native compiler)                                                                   |
| **Styling and UI**             | Tailwind CSS **4**, Ark UI **5**, Radix UI primitives **1.x / 2.x**, Lucide React **1**, Motion **15**, YuTheme                    |
| **Client data and state**      | TanStack Query **5**, TanStack Table **9**, Zustand **5**, nuqs **2**                                                              |
| **Forms and validation**       | React Hook Form **7**, Zod **4**                                                                                                   |
| **API and serialization**      | tRPC **11**, SuperJSON **2**                                                                                                       |
| **Database**                   | PostgreSQL **17**, node-postgres **8**, Drizzle ORM **0.x**, Drizzle Kit **0.x**                                                   |
| **Authentication**             | Better Auth **1**                                                                                                                  |
| **Cache and abuse protection** | Upstash Redis client **1**, Upstash Rate Limit **2**, React Turnstile **1**                                                        |
| **Content and localization**   | Content Collections **0.x**, MDX, Shiki **4**, remark **15**, next-intl **4**                                                      |
| **Media and charts**           | Sharp **0.x**, Recharts **3**                                                                                                      |
| **Email and storage**          | React Email **6**, Resend **6**, AWS SDK for S3 **3** (S3-compatible storage)                                                      |
| **Build tooling**              | Vite **8**, tsup **9**                                                                                                             |
| **Testing and quality**        | Vitest **5**, Playwright **1**, React Testing Library **16**, axe-core Playwright **4**, ESLint **10**, Prettier **3**, Knip **6** |
| **Release tooling**            | Changesets **3**, Commitlint **21**, GitHub Actions                                                                                |
| **Deployment**                 | Next.js standalone, Docker Compose, Distroless Node.js **26**, Nginx **1**, Cloudflare Tunnel and Vercel                           |

**TypeScript compatibility:** the workspace uses the TypeScript **7** native compiler for `tsc` and the TypeScript **6** API through a side-by-side package alias for tooling that still consumes that API. Both are intentional.

Some libraries have not reached their first stable major; `0.x` denotes major zero, not a pinned minor version.

To inspect all exact direct package versions:

```bash
pnpm -r list --depth 0
```

## Repository layout

```text
apps/
├── web/                         # Dynamic website and application
└── docs/                        # Static component and engineering documentation

packages/
├── db/                          # Schema, database client and migrations
├── emails/                      # React Email templates
├── env/                         # Validated environment configuration
├── i18n/                        # Locales and translations
├── kv/                          # Redis integration and rate limiting
├── mdx-plugins/                 # Shared MDX plugins and syntax highlighting
├── ui/                          # YuTheme and reusable UI primitives
├── shared/                      # Shared constants and configuration
├── utils/                       # Utilities
├── eslint-config/               # Shared lint rules
├── prettier-config/             # Shared formatter configuration
├── prettier-plugin-package-json/ # Package manifest formatting
└── tsconfig/                    # Shared TypeScript configuration

deploy/selfhost/                 # Dockerfiles, Compose, local build and health checks
scripts/                         # Translation, maintenance and deployment utilities
```

## Getting started

### Requirements

- Node.js **26**, using the version specified in [`.nvmrc`](.nvmrc).
- pnpm **12**, using the version declared in [`package.json`](package.json).
- A PostgreSQL database and the integrations needed by the features you want to run.

### Local setup

From the repository root:

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
```

Configure the new environment file with your own values. If you need database-backed features, point it at a **development** database and apply its migrations:

```bash
pnpm db:migrate
pnpm dev
```

Run an application independently with `pnpm dev:web` or `pnpm dev:docs`.

| Local application | URL                                            |
| ----------------- | ---------------------------------------------- |
| Website           | [http://localhost:3000](http://localhost:3000) |
| Documentation     | [http://localhost:3002](http://localhost:3002) |

### Environment configuration

Use [`.env.example`](.env.example) as the starting point and [`packages/env/src/index.ts`](packages/env/src/index.ts) as the authoritative schema.

- Keep local environment files and production credentials out of Git.
- Use the correct public website URL for canonical links and emails.
- Configure optional integrations only when needed.
- For trusted remote development, set `WEBSITE_DEV_ALLOWED_ORIGINS` in an ignored `apps/web/.env.local` file as a comma-separated list of hostnames, without schemes or ports.

See the [environment recipe](apps/docs/src/content/recipes/env.mdx) for details. When adapting the project, replace the personal branding, mascot identity and provider credentials with your own.

## Development workflow

| Task                                | Command                                        |
| ----------------------------------- | ---------------------------------------------- |
| Start development                   | `pnpm dev`                                     |
| Build apps and packages             | `pnpm build`                                   |
| Generate MDX collections            | `pnpm build:mdx`                               |
| Lint, type-check and format         | `pnpm check`                                   |
| Full static checks                  | `pnpm check:all`                               |
| Unit tests                          | `pnpm test:unit`                               |
| End-to-end tests                    | `pnpm test:e2e`                                |
| Unused dependency and export checks | `pnpm check:knip`                              |
| Inspect local database              | `pnpm db:studio`                               |
| Plan a translation                  | `pnpm translate:site -- --target es --dry-run` |

Before publishing changes, run:

```bash
pnpm build:mdx
pnpm check:all
pnpm test:unit
pnpm build
```

Install the Playwright browsers with `pnpm test:e2e:install` before running browser tests. See the [validation guide](apps/docs/src/content/recipes/validation.mdx) for the full workflow.

### Content and localization

The website supports English, Portuguese, Spanish, Japanese, Simplified Chinese, French and German. Locales and messages are managed in [`packages/i18n`](packages/i18n).

The local-only translation tool works with an OpenAI-compatible endpoint and supports dry runs and adjustable batch sizes. See the [translation recipe](apps/docs/src/content/recipes/site-translation.mdx) for configuration and examples.

### Database changes

Generate and review migrations before applying them. Use the [Drizzle recipe](apps/docs/src/content/recipes/drizzle.mdx) for the development and production preflight checklist. Production migrations are explicit operations, not part of the hosting pipeline.

## Deployment

This workspace supports two deployment models without changing the application code.

| Target          | Website                                                       | Documentation                              |
| --------------- | ------------------------------------------------------------- | ------------------------------------------ |
| **Self-hosted** | Next.js standalone in a non-root Distroless Node.js container | Static export served by unprivileged Nginx |
| **Vercel**      | Next.js application                                           | Static Next.js export served by Vercel     |

### Self-hosted

The containerized target uses local image builds, separate web and docs services, persistent cache, health checks and scheduled jobs. Cloudflare Tunnel can provide public HTTPS ingress while the origins remain private.

Start with the [self-hosting guide](deploy/selfhost/README.md). It covers preparation, environment configuration, image builds, smoke tests, Compose, cron scheduling and rollback.

### Vercel

The repository also supports two monorepo-aware Vercel projects, with root directories `apps/web` and `apps/docs`. The docs build exports HTML and assets to `apps/docs/out/`; it does not require a Next.js runtime.

GitHub is the primary source and the home of GitHub Actions CI. GitLab and an additional configured Git mirror keep the source synchronized. Deployment environment variables, private remote URLs and production configuration remain outside this repository.

See the [Vercel deployment recipe](apps/docs/src/content/recipes/vercel-deploy.mdx) for hosting settings and verification. Do not run the local scheduled jobs alongside active Vercel cron schedules.

## Project documentation

More detailed guides are maintained alongside the source:

| Guide                                                                          | Purpose                                                |
| ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| [Website architecture](apps/docs/src/content/recipes/website-architecture.mdx) | Application boundaries, packages and content structure |
| [YuTheme](packages/ui/styles/README.md)                                        | Shared design tokens and UI conventions                |
| [Environment](apps/docs/src/content/recipes/env.mdx)                           | Configuration and integrations                         |
| [Abuse protection](apps/docs/src/content/recipes/abuse-protection.mdx)         | Rate limiting and security controls                    |
| [SEO and indexing](apps/docs/src/content/recipes/seo-indexing.mdx)             | Search visibility and crawler surfaces                 |
| [Self-hosting](deploy/selfhost/README.md)                                      | Local container deployment and rollback                |

For maintenance, inspect the exact installed packages and verify dependency upgrades using the same checks and builds above. Diagnose minified browser errors in development mode rather than relaxing production protections.

## Contributing

This is primarily a personal project, but thoughtful contributions are welcome. Open an issue to describe a change, keep pull requests focused, follow the existing conventions and include tests for non-trivial behavior.

## License and acknowledgements

Distributed under the [GNU Affero General Public License, version 3](license.md).

Originally inspired by Nelson Lai's personal website, this project has evolved into its own design and engineering workspace. Thank you to Nelson for the inspiration.

---

<div align="center">

**[yuricunha.com](https://yuricunha.com)** · [GitHub](https://github.com/isyuricunha) · [Email](mailto:me@yuricunha.com)

</div>
