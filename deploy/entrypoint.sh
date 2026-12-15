#!/bin/sh
# Applies pending migrations, then starts whatever CMD was given (the Next.js server).
set -e
node ./migrate.mjs
exec "$@"
