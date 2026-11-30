#!/usr/bin/env bash
set -euo pipefail

curl --fail-with-body --max-time 30 --get 'https://jobicy.com/api/jobs' \
  --data-urlencode 'count=10' \
  --data-urlencode 'level=senior' \
  --data-urlencode 'type=full-time' \
  --data-urlencode 'tag=python' \
  --data-urlencode 'order=match'
