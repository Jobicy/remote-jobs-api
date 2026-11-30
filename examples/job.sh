#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 1 ] || [[ ! "$1" =~ ^[1-9][0-9]{0,15}$ ]] || (( 10#$1 > 9007199254740991 )); then
  printf '%s\n' 'Usage: bash examples/job.sh JOB_ID (1–9007199254740991)' >&2
  exit 1
fi

# cURL returns nonzero for HTTP 404/410; --fail-with-body preserves the JSON error.
curl --fail-with-body --max-time 30 --get 'https://jobicy.com/api/jobs' --data-urlencode "jobId=$1"
