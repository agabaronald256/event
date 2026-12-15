#!/bin/sh
set -eu

node scripts/migrate.js

if [ "${SEED_DEMO_EVENTS:-false}" = "true" ]; then
  node dist/scripts/setup.js
  ALLOW_PRODUCTION_DEMO_SEED=true node scripts/seed-demo-events.js
fi

# Do not expose the one-time bootstrap credentials to the long-running API.
unset OWNER_EMAIL OWNER_PASSWORD SEED_DEMO_EVENTS
exec node dist/server.js
