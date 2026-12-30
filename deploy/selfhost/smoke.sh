#!/usr/bin/env bash
# Smoke-test validation-tag images only: no public ports, no real credentials.
set -Eeuo pipefail
umask 077
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)
build_here=0
if [[ $# == 0 ]]; then
  tag=validation-$(date -u +%Y%m%d%H%M%S)-$$
  build_here=1
else
  tag=$1
fi
[[ "$tag" =~ ^validation-[A-Za-z0-9_.-]+$ ]] || { echo 'Use a validation image tag' >&2; exit 1; }
data=${WEBSITE_DATA_DIR:-"$HOME/docker/docker-data/website"}
mkdir -p "$data/build"
tmp=$(mktemp -d "$data/build/smoke.XXXXXXXX")
web=
docs=
cleanup() {
  local status=$?
  if [[ "$status" != 0 ]]; then
    [[ -z "$web" ]] || docker logs --tail 30 "$web" >&2 || true
    [[ -z "$docs" ]] || docker logs --tail 30 "$docs" >&2 || true
  fi
  [[ -z "$web" ]] || docker rm -f "$web" >/dev/null 2>&1 || true
  [[ -z "$docs" ]] || docker rm -f "$docs" >/dev/null 2>&1 || true
  if [[ "$build_here" == 1 ]]; then
    docker image rm "website-web:$tag" "website-docs:$tag" >/dev/null 2>&1 || true
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT

# Fake local-only values; routes requiring real services must not be exercised.
cat > "$tmp/env" <<'EOF'
NODE_ENV=production
CI=false
WEBSITE_PROXY_MODE=cloudflare
NEXT_PUBLIC_WEBSITE_URL=https://yuricunha.com
DATABASE_URL=postgresql://smoke:smoke@127.0.0.1:1/smoke
UPSTASH_REDIS_REST_URL=http://127.0.0.1:1
UPSTASH_REDIS_REST_TOKEN=test-smoke-token
RESEND_API_KEY=re_test_smoke_only
BETTER_AUTH_SECRET=smoke-only-never-use-production-0123456789
BETTER_AUTH_URL=https://yuricunha.com
IP_ADDRESS_SALT=smoke-only-never-use-production
ANALYTICS_IP_HASH_SALT=smoke-only-never-use-production
CRON_SECRET=smoke-only-never-use-production
NEXT_PUBLIC_FLAG_COMMENT=false
NEXT_PUBLIC_FLAG_AUTH=false
NEXT_PUBLIC_FLAG_STATS=false
NEXT_PUBLIC_FLAG_LASTFM=false
NEXT_PUBLIC_FLAG_LASTFM_IMPORT=false
NEXT_PUBLIC_FLAG_ANALYTICS=false
NEXT_PUBLIC_FLAG_GUESTBOOK_NOTIFICATION=false
NEXT_PUBLIC_FLAG_LIKE_BUTTON=false
NEXT_PUBLIC_FLAG_TURNSTILE=false
EOF
if [[ "$build_here" == 1 ]]; then
  WEBSITE_IMAGE_TAG="$tag" WEBSITE_VALIDATE=1 "$repo/deploy/selfhost/build.sh" "$tmp/env"
fi
mkdir "$tmp/cache"
web=$(docker run -d --network none --init --cap-drop ALL --security-opt no-new-privileges \
  --memory 2g --cpus 2 --env-file "$tmp/env" -e HOSTNAME=0.0.0.0 \
  --mount "type=bind,src=$tmp/cache,dst=/app/apps/web/.next/cache" \
  "website-web:$tag")
docs=$(docker run -d --network none --init --cap-drop ALL --security-opt no-new-privileges \
  --memory 64m --cpus 0.25 --read-only --tmpfs /tmp:size=16m,mode=1777 \
  "website-docs:$tag")
node_exec() { docker exec "$web" /nodejs/bin/node "$@"; }
for i in {1..30}; do
  if node_exec -e "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exitCode=1}).catch(()=>process.exitCode=1)" 2>/dev/null; then break; fi
  if ! docker inspect --format '{{.State.Running}}' "$web" | grep -qx true; then docker logs --tail 30 "$web" >&2; exit 1; fi
  if [[ "$i" == 30 ]]; then docker logs --tail 30 "$web" >&2; exit 1; fi
  sleep 1
done
node_exec -e '
  const assert = require("node:assert/strict")
  const fs = require("node:fs")
  const origin = "http://127.0.0.1:3000"
  async function check(path, expected) {
    const r = await fetch(origin + path, { redirect: "manual" })
    console.log(path, r.status, r.headers.get("content-type") || "")
    assert.equal(r.status, expected, path)
    return r
  }
  ;(async () => {
    assert.notEqual(process.getuid(), 0)
    assert.equal(fs.existsSync("/bin/sh"), false)
    const health = await (await check("/api/health", 200)).json()
    assert.equal(health.ok, true)
    const home = await check("/", 200)
    const html = await home.text()
    assert.ok(html.includes("<html"))
    const match = html.match(/(?:src|href)="(\/_next\/static\/[^"]+)"/)
    assert.ok(match, "home HTML must link to built static assets")
    const asset = await check(match[1], 200)
    assert.ok(!asset.headers.get("content-type")?.includes("text/html"))
    await check("/blog", 200)
    await check("/sitemap.xml", 200)
    await check("/selfhost-validation-missing-321", 404)
    await check("/api/cron/alerts", 401)
    const images = fs.readdirSync("/app/apps/web/public/images", { recursive: true })
    const sample = images.find(path => /\.png$/i.test(path))
    assert.ok(sample, "local image fixture")
    const image = await check("/_next/image?url=" + encodeURIComponent("/images/" + sample) + "&w=128&q=75", 200)
    assert.match(image.headers.get("content-type") || "", /^image\//)
    const mdx = fs.readdirSync("/app/apps/web/src/content/blog/en")
    assert.ok(mdx.some(path=>path.endsWith(".mdx")))
    console.log("Runtime UID, static files, image optimization, original MDX, and cron authentication verified")
  })().catch(error => { console.error(error); process.exitCode = 1 })
'
echo 'Docs home and clean URL:'
docker exec "$docs" wget -q -O /dev/null http://127.0.0.1:8080/
docker exec "$docs" wget -q -O /dev/null http://127.0.0.1:8080/ui/components/accordion
docker exec "$docs" wget -q -O /dev/null http://127.0.0.1:8080/llms.txt
docker exec "$docs" wget -S -O /dev/null http://127.0.0.1:8080/embed 2>&1 | grep -i "X-Robots-Tag: noindex,nofollow"
if docker exec "$docs" wget -q -O /dev/null http://127.0.0.1:8080/selfhost-validation-missing-321; then
  echo 'Docs unexpectedly returned success for missing path' >&2; exit 1
fi
echo 'Docs static serving verified'
docker stats --no-stream --format '{{.Name}} {{.CPUPerc}} {{.MemUsage}}' "$web" "$docs"
echo 'Smoke checks passed. Both temporary containers will be removed.'
