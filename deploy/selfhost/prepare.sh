#!/usr/bin/env bash
# Install configuration templates only. Does not enable timers or run services.
set -Eeuo pipefail
umask 077
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)
target="${WEBSITE_COMPOSE_DIR:-$HOME/docker/docker-compose/website}"
data="${WEBSITE_DATA_DIR:-$HOME/docker/docker-data/website}"
mkdir -p "$target" "$target/systemd" "$data/web-cache" "$data/build" "$data/pnpm-cache"
# Never overwrite local configuration or env files.
for file in compose.yaml; do
  if [[ -e "$target/$file" ]]; then
    cmp -s "$repo/deploy/selfhost/$file" "$target/$file" || {
      echo "Existing configuration differs: $target/$file (review manually)" >&2
      exit 1
    }
  else
    install -m 0644 "$repo/deploy/selfhost/$file" "$target/$file"
  fi
done
for src in "$repo"/deploy/selfhost/systemd/*; do
  dest="$target/systemd/$(basename "$src")"
  if [[ -e "$dest" ]]; then
    cmp -s "$src" "$dest" || { echo "Existing configuration differs: $dest" >&2; exit 1; }
  else
    install -m 0644 "$src" "$dest"
  fi
done
if [[ ! -e "$target/website.env.example" ]]; then
  install -m 0600 "$repo/.env.example" "$target/website.env.example"
fi
echo "Prepared $target. No environment or service created."
