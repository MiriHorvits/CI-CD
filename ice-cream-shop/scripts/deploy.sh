#!/usr/bin/env bash
# Local / manual deploy helper. Mirrors the CD job in .github/workflows/ci-cd.yml.
set -euo pipefail

IMAGE="${IMAGE:-ice-cream-shop:local}"
CONTAINER="${CONTAINER:-ice-cream-shop}"
PORT="${PORT:-3000}"
HEALTH_URL="http://127.0.0.1:${PORT}/health"

# Remember the image currently running, so we can roll back on failure
PREV_IMAGE="$(docker inspect --format '{{.Config.Image}}' "${CONTAINER}" 2>/dev/null || true)"

echo "==> Building image ${IMAGE}"
docker build -t "${IMAGE}" .

echo "==> Replacing container ${CONTAINER}"
docker stop "${CONTAINER}" >/dev/null 2>&1 || true
docker rm "${CONTAINER}" >/dev/null 2>&1 || true

docker run -d --name "${CONTAINER}" \
  -p "${PORT}:3000" \
  -e APP_VERSION="${APP_VERSION:-local}" \
  --restart unless-stopped \
  "${IMAGE}"

echo "==> Waiting for health check"
for _ in $(seq 1 20); do
  if curl -fsS "${HEALTH_URL}" >/dev/null 2>&1; then
    echo "==> Deployed: http://127.0.0.1:${PORT}"
    exit 0
  fi
  sleep 1
done

echo "!! Health check failed" >&2
docker logs "${CONTAINER}" >&2 || true

if [ -n "${PREV_IMAGE}" ] && [ "${PREV_IMAGE}" != "${IMAGE}" ]; then
  echo "==> Rolling back to ${PREV_IMAGE}" >&2
  docker stop "${CONTAINER}" >/dev/null 2>&1 || true
  docker rm "${CONTAINER}" >/dev/null 2>&1 || true
  docker run -d --name "${CONTAINER}" \
    -p "${PORT}:3000" \
    -e APP_VERSION=rollback \
    --restart unless-stopped \
    "${PREV_IMAGE}"
  echo "==> Rolled back" >&2
fi

exit 1
