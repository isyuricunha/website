#!/usr/bin/env bash
# Build the two runtime images locally. No Compose up, DNS, or database migration.
set -Eeuo pipefail
umask 077
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)
env_file=${1:-"$HOME/docker/docker-compose/website/website.env"}
if [[ ! -s "$env_file" ]]; then
  printf 'Missing environment file: %s\nCopy website.env.example and fill it in first.\n' "$env_file" >&2
  exit 1
fi
env_file=$(realpath "$env_file")
data_root=${WEBSITE_DATA_DIR:-"$HOME/docker/docker-data/website"}
tag=${WEBSITE_IMAGE_TAG:-local}
[[ "$tag" =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}$ ]] || { echo 'Invalid image tag' >&2; exit 1; }
[[ "$(id -u)" != 0 ]] || { echo 'Run as the non-root Docker user.' >&2; exit 1; }
mkdir -p "$data_root/build" "$data_root/pnpm-cache" "$data_root/web-cache"
data_root=$(realpath "$data_root")
# A private scratch tree on the data disk. Never change the working checkout.
work=$(mktemp -d "$data_root/build/run.XXXXXXXX")
retain=false
trap 'if [[ "$retain" == true && "${WEBSITE_VALIDATE:-0}" == 1 && "${WEBSITE_KEEP_FAILED_BUILD:-0}" == 1 ]]; then printf "Validation artifacts retained at %s\n" "$work" >&2; else rm -rf -- "$work"; fi' EXIT
mkdir -p "$work/source" "$work/web" "$work/docs"

# Snapshot tracked and new non-ignored files, including pending code changes.
# Explicitly omit private env files, even if accidentally tracked.
git -C "$repo" ls-files -c -o --exclude-standard -z |
  python3 -c 'import os,sys
os.chdir(sys.argv[1])
seen=set()
for item in sys.stdin.buffer.read().split(b"\0"):
    if not item or item in seen: continue
    seen.add(item)
    base=os.path.basename(item)
    if base.startswith(b".env") and base != b".env.example": continue
    if base == b"website.env" or not os.path.lexists(item): continue
    sys.stdout.buffer.write(item+b"\0")' "$repo" |
  tar -C "$repo" --null --no-recursion -T - -cf - |
  tar -C "$work/source" -xf -

node_version=$(tr -d 'v\r\n' < "$work/source/.nvmrc")
pnpm_version=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["packageManager"].split("@",1)[1].split("+",1)[0])' "$work/source/package.json")
[[ "$node_version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Expected exact Node version in .nvmrc' >&2; exit 1; }
[[ "$pnpm_version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Expected exact pnpm version' >&2; exit 1; }
[[ "${node_version%%.*}" == 26 ]] || { echo 'Review the runtime base when changing Node.js major' >&2; exit 1; }

revision=$(git -C "$repo" rev-parse HEAD)
branch=$(git -C "$repo" branch --show-current)
branch=${branch:-selfhost}
build_image="node:$node_version-trixie-slim"

echo "Building with $build_image and pnpm $pnpm_version on $data_root"
docker run --rm --init --user "$(id -u):$(id -g)" \
  --cpus "${WEBSITE_BUILD_CPUS:-3}" --memory "${WEBSITE_BUILD_MEMORY:-10g}" \
  --mount "type=bind,src=$data_root,dst=/data" \
  --mount "type=bind,src=$env_file,dst=/run/website.env,readonly" \
  -w "/data/build/$(basename "$work")/source" -e HOME=/data/pnpm-cache/home -e XDG_CACHE_HOME=/data/pnpm-cache/xdg \
  -e npm_config_cache=/data/pnpm-cache/npm -e CI=true -e SKIP_INSTALL_SIMPLE_GIT_HOOKS=1 \
  -e NODE_OPTIONS=--max-old-space-size=6144 -e NEXT_TELEMETRY_DISABLED=1 \
  -e "PNPM_VERSION=$pnpm_version" -e "WEBSITE_REVISION=$revision" -e "WEBSITE_BRANCH=$branch" \
  -e "WEBSITE_VALIDATE=${WEBSITE_VALIDATE:-0}" \
  "$build_image" sh -ec '
    mkdir -p "$HOME" "$XDG_CACHE_HOME" /data/pnpm-cache/tools
    # Node 26 no longer includes Corepack. Install only the pinned workspace tool.
    if ! test -x "/data/pnpm-cache/tools/$PNPM_VERSION/node_modules/.bin/pnpm"; then
      npm install --prefix "/data/pnpm-cache/tools/$PNPM_VERSION" --no-audit --no-fund --foreground-scripts "pnpm@$PNPM_VERSION"
    fi
    # pnpm 12 installs a native executable in its lifecycle scripts. A
    # shell-only stub without a shebang breaks direct exec() from Turborepo.
    if [ "$(head -c 4 "/data/pnpm-cache/tools/$PNPM_VERSION/node_modules/.bin/pnpm" | od -An -tx1 | tr -d " ")" != 7f454c46 ]; then
      npm rebuild --prefix "/data/pnpm-cache/tools/$PNPM_VERSION" --foreground-scripts pnpm
    fi
    export PATH="/data/pnpm-cache/tools/$PNPM_VERSION/node_modules/.bin:$PATH"
    pnpm --version
    pnpm install --frozen-lockfile --store-dir /data/pnpm-cache/store
    node --env-file=/run/website.env deploy/selfhost/build-in-container.mjs \
      "/data/pnpm-cache/tools/$PNPM_VERSION/node_modules/.bin/pnpm" \
      "$WEBSITE_REVISION" "$WEBSITE_BRANCH" "$WEBSITE_VALIDATE"
  '
retain=true

web="$work/source/apps/web"
docs="$work/source/apps/docs"
standalone="$web/.next/standalone"
test -f "$standalone/apps/web/server.js"
test -d "$web/.next/static"
test -f "$docs/out/index.html"

# The monorepo-aware runtime, plus files Next intentionally leaves outside it.
cp -a "$standalone" "$work/web/standalone"
mkdir -p "$work/web/standalone/apps/web/.next/cache" "$work/web/standalone/apps/web/.next/static" \
  "$work/web/standalone/apps/web/public" "$work/web/standalone/apps/web/src/content/blog"
cp -a "$web/.next/static/." "$work/web/standalone/apps/web/.next/static/"
cp -a "$web/public/." "$work/web/standalone/apps/web/public/"
# blog-service reads original MDX at runtime in addition to compiled collections.
cp -a "$web/src/content/blog/." "$work/web/standalone/apps/web/src/content/blog/"
# A copied env file must never get inside the runtime layer.
if find "$work/web/standalone" -type f -name '.env*' -print -quit | grep -q .; then
  echo 'Refusing runtime artifact with an environment file' >&2; exit 1
fi
cp "$work/source/deploy/selfhost/cron.mjs" "$work/web/"
cp -a "$docs/out" "$work/docs/out"
cp "$work/source/deploy/selfhost/nginx-docs.conf" "$work/docs/"
printf 'Runtime artifacts: '; du -sh "$work/web" "$work/docs"

docker build --build-arg "APP_UID=$(id -u)" --build-arg "APP_GID=$(id -g)" \
  --label "org.opencontainers.image.revision=$revision" \
  -f "$work/source/deploy/selfhost/Dockerfile.web" -t "website-web:$tag" "$work/web"
docker build --label "org.opencontainers.image.revision=$revision" \
  -f "$work/source/deploy/selfhost/Dockerfile.docs" -t "website-docs:$tag" "$work/docs"
docker image ls --format '{{.Repository}}:{{.Tag}} {{.Size}}' | grep -E "^website-(web|docs):$tag "
retain=false
echo 'Images built. Nothing deployed. Fill configuration and start Compose separately.'
