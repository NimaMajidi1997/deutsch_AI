#!/bin/bash
# Runs on the server: pulls the new image and restarts the container.
# Usage: deploy.sh <image:tag>   (public ghcr.io image, no login needed)
set -euo pipefail

IMAGE="$1"
CONTAINER_NAME=deutschai
MEDIA_DIR=/srv/deutschai/media   # filled by scripts/push_media.py
CACHE_VOLUME=deutschai-cache     # optimized images (AVIF/WebP), kept across deploys
PORT=8001                        # nginx proxies deutschai.nimadevops.de here

echo "📥 Pulling $IMAGE..."
docker pull "$IMAGE"

# NiFo (deutschai.nimadevops.de/nifo, private repo) reads the cards from here. It mounts all of
# /srv/deutschai, so swapping the folder is safe while it runs.
CARDS_DIR=/srv/deutschai/cards
echo "🃏 Copying cards to $CARDS_DIR..."
tmp=$(docker create "$IMAGE")
rm -rf "$CARDS_DIR.new" "$CARDS_DIR.old"
docker cp "$tmp":/app/content/cards "$CARDS_DIR.new"
docker rm "$tmp" >/dev/null
if [ -d "$CARDS_DIR" ]; then mv "$CARDS_DIR" "$CARDS_DIR.old"; fi
mv "$CARDS_DIR.new" "$CARDS_DIR"
rm -rf "$CARDS_DIR.old"

echo "🔄 Replacing container..."
mkdir -p "$MEDIA_DIR"
docker rm -f "$CONTAINER_NAME" || true
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  -p 127.0.0.1:$PORT:3000 \
  -v "$MEDIA_DIR":/app/content/media:ro \
  -v "$CACHE_VOLUME":/app/web/.next/cache \
  "$IMAGE"

echo "🧼 Removing old deutschai images (keeping the newest 3 for rollback)..."
docker images "${IMAGE%:*}" --format '{{.ID}}' | awk '!seen[$0]++' | tail -n +4 | xargs -r docker rmi -f || true

echo "✅ deutschAI deployed: $IMAGE"
