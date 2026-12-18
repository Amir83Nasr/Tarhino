#!/bin/sh
# Applies the Prisma schema to the runtime database, then starts the web app.
# Keeping this at container startup means deployments need no manual db:push.
set -e

cd /app/packages/db

attempts=0
until bun x prisma db push; do
  attempts=$((attempts + 1))
  if [ "$attempts" -ge 5 ]; then
    echo "Database schema sync failed after $attempts attempts." >&2
    exit 1
  fi
  echo "Database not ready; retrying schema sync in 3s..." >&2
  sleep 3
done

cd /app/apps/web
exec bun x next start --hostname 0.0.0.0
