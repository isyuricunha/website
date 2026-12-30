# Temporary self-hosting

This is an alternative to Vercel, not a replacement. The normal Vercel build,
settings, cron definitions and Git integration remain intact. No registry push
or deployment occurs during the local build.

## 1. Prepare the host

From the repository root:

```bash
./deploy/selfhost/prepare.sh
cd ~/docker/docker-compose/website
cp -n website.env.example website.env
chmod 600 website.env
```

Fill `website.env` with your **actual** Vercel project environment variables.
The sample deliberately disables optional features; copy the production feature
flags too. In particular, set the real database, Upstash, Resend, auth, public
URL, salts, Cloudflare Turnstile, R2 and cron credentials as used by the website.
Do not copy Vercel-managed platform variables (`VERCEL*`, `CI`, `PORT`,
`HOSTNAME`, `NODE_ENV`). Use literal single quotes for values containing
dollar signs; the file is read by both Node and Compose, not sourced as a shell
script. Do not commit it. Keep `NEXT_PUBLIC_*` settings identical at build and
runtime (Next.js inlines them). Changing them requires a rebuild.

Prepare does not create the live environment file, start services, change DNS,
install timers, or migrate the database. It refuses to overwrite a differing
existing Compose or timer file.

## 2. Build locally once secrets are ready

```bash
cd /path/to/website
./deploy/selfhost/build.sh ~/docker/docker-compose/website/website.env
```

The build runs in a temporary Debian 13 Node.js container matching the exact
Node version in `.nvmrc`; pnpm is pinned by `package.json`. Install/build
data and package cache use the configured host storage under
`~/docker/docker-data/website/`. Source/build output resides in a private
temporary subtree removed when the build finishes. The source checkout,
existing dependencies and other services are untouched. Credentials are only
mounted into the builder and injected at runtime, never copied into an image
or passed as Docker build arguments. Public configuration is intentionally
embedded by Next.js. Do not use real secrets in public client-side variables.

The web runtime is Node.js 26 Distroless (Debian 13, non-root numeric UID/GID,
no shell/package manager) with the Next.js standalone trace, its public and
static assets and blog MDX needed by the admin content reader. Docs use the
already-static export plus upstream Nginx Unprivileged Alpine Slim. Runtime
base images are pinned by digest; update tags/digests deliberately when
updating dependencies. Runtime images are kept in Docker's existing local
image store. Neither image contains the pnpm workspace, build tools or an
environment file.

Optional controls: `WEBSITE_BUILD_CPUS` (default 3),
`WEBSITE_BUILD_MEMORY` (default 10g), `WEBSITE_IMAGE_TAG` (default local),
and `WEBSITE_DATA_DIR`. If you override the data path, use the same value for
prepare/build/Compose. Builds require internet access to package registries.
Do not deploy a validation build using fake credentials.

### Validate with fake credentials

```bash
./deploy/selfhost/smoke.sh
```

This builds uniquely tagged test images with synthetic local-only settings,
runs focused regression tests after MDX generation, boots disposable containers
on a network-less interface (no published ports), checks actual HTTP responses,
static assets, optimized images, health, cron authorization and docs, and
removes the test containers and images. It does not touch production services. For debugging packaging failures only, set
`WEBSITE_KEEP_FAILED_BUILD=1` to retain the private validation build tree;
remove that tree after investigation.

## 3. Start locally, only when authorized

```bash
cd ~/docker/docker-compose/website
docker compose config --quiet
docker compose up -d --no-build --wait
docker compose ps
curl -fsS http://127.0.0.1:18080/api/health
curl -fsS http://127.0.0.1:18081/ >/dev/null
```

The service is intentionally reachable only on loopback (TCP 18080 for web,
18081 for docs; override using Compose variables `WEBSITE_WEB_PORT` and
`WEBSITE_DOCS_PORT`). The Next cache uses a host bind mount; logs are size-limited.
The web container has a 2 GiB / 2 CPU ceiling and docs 64 MiB / 0.25 CPU.
These are initial limits, not measured capacity.

Only after local verification, point the **existing** Cloudflare Tunnel
public hostnames at the HTTP origins `http://127.0.0.1:18080` (website)
and `http://127.0.0.1:18081` (docs), if cloudflared is running on the host.
A containerized cloudflared must reach the origin through an explicitly
configured private network rather than its own loopback. Keep the origin
private: self-hosted rate limiting trusts Cloudflare's visitor header
only behind controlled Cloudflare ingress and rejects the Vercel-header fallback.
Never expose the origin directly to the internet. Do not cache authenticated
pages, APIs, or private responses in Cloudflare. Keep cache rules for the
public static assets separate from personalized routes.

## 4. Replace Vercel Cron only during the cutover

The included user systemd timers match the two Vercel cron times in UTC. They
invoke the existing authorized endpoints inside the web container, using its
`CRON_SECRET` without putting that value on a command line. Enable **only
after** the website is up, with the real secret and dependencies configured.
Do not run these alongside an active Vercel schedule. The retention job deletes
old records; test against a non-production database before changing its logic.

```bash
cd ~/docker/docker-compose/website
mkdir -p ~/.config/systemd/user
install -m 0644 systemd/* ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now website-alerts.timer website-data-retention.timer
systemctl --user list-timers 'website-*'
```

A user manager needs to stay active (e.g. an existing enabled lingering user)
for timers to run after logout. Verify rather than changing system policy
automatically. Timers do not replay missed jobs.

## 5. Rollback

Before redirecting traffic back to Vercel, disable the local timers. Only then
restore the previous Cloudflare routing and stop the containers:

```bash
systemctl --user disable --now website-alerts.timer website-data-retention.timer
cd ~/docker/docker-compose/website
docker compose down
```

The cache and environment stay on disk. No volumes are deleted and no database
migrations are performed. Blog MDX edits made from the runtime admin are not
canonical source changes: the normal release flow must still update Git and
rebuild the site. Review any edits before replacing a running container.
For updates build a distinct tag, verify it, then set `WEBSITE_IMAGE_TAG`
in Compose's configuration environment and restart only the two services.

## References

- [Next.js standalone and monorepo tracing](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [Node.js official Docker images](https://github.com/nodejs/docker-node)
- [Distroless Node.js](https://github.com/GoogleContainerTools/distroless/tree/main/nodejs)
- [NGINX Unprivileged](https://github.com/nginx/docker-nginx-unprivileged)
- [Cloudflare headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/)
