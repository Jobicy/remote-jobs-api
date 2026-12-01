---
name: jobicy-remote-jobs
description: Search, filter, compare and retrieve remote jobs through Jobicy REST API 2.4.1 or MCP, and check stored listing statuses.
---

# Jobicy Remote Jobs

Use public access by default. The REST feed returns up to 100 jobs per page in a seven-day publication window with a three-hour delay. Full lookup by jobId bypasses that window and delay.

## Available interfaces

Jobs API:
https://jobicy.com/api/jobs

Batch status API (GET, up to 100 IDs):
https://jobicy.com/api/jobs/status?ids=123456,123457

OpenAPI:
https://jobicy.com/api/openapi.json

MCP:
https://jobicy.com/mcp

Docs:
https://jobicy.com/jobs-rss-feed

## Workflow

1. Identify the user's role, location, level, employment type and employer constraints.
2. Discover location/category slugs with get=locations/get=industries. For levels/types, use get=levels/get=types and the fixed lists below. For employer filtering, use companySlug returned by a job rather than guessing from companyName.
3. Combine REST filters geo, industry, tag, level, type and employer. Alternatives within a parameter use OR; different parameters use AND. A well-formed unknown employer returns no matches; unsupported level/type values return HTTP 400.
4. Choose order=newest, match, title-az or title-za. match requires tag; salary sorting is not supported. Keyword queries accept 2–140 characters, with comma-separated OR alternatives.
5. Follow nextCursor unchanged with the same effective filters and order; count can change from 1 to 100. Cursors expire 24 hours after the first request. On HTTP 400 caused by a stale/changed cursor, start a fresh traversal. Deduplicate by id.
6. Preserve public source attribution and the returned Jobicy URL. Do not invent missing salary or location information; sanitize HTML before rendering jobDescription.
7. Retrieve one complete active job with GET /api/jobs?jobId=ID, without count, get, cursor or feed filters. The normal jobs array contains one object. HTTP 410 means closed; HTTP 404 means unknown or not publicly available.

## Fixed REST values

- level: director, entry-level, junior, midweight, senior.
- type: contract, full-time, internship, part-time.
- internship is a type, not a level. Values match exact slugs, without descendant expansion.
- companySlug is the canonical employer slug. jobLevelSlugs/jobTypeSlugs contain supported filter values.
- expiryDate is a scheduled UTC timestamp or null. It does not rule out earlier closure.

## Check stored listings

Use the REST batch status endpoint for stored IDs, including jobs older than the seven-day feed window. `active` means open, `closed` means expired or filled, and `unknown` means unavailable or not publicly exposed. Do not treat absence from the feed, `unknown`, or an HTTP failure as confirmed closure. Status checks are free and return one record per distinct ID. This REST endpoint does not imply a corresponding MCP tool.

## Commercial access and reliability

Use Commercial access only when requested and a server-side Bearer key is configured. Feed and full single-job lookup can debit USD 0.010 once per direct-link job per API key, sharing purchase history. Repeats and jobs without a direct URL cost zero; batch status and taxonomy lookups are free. Keep keys out of URLs, logs and client-side code. Commercial responses may use original application URLs and do not require attribution.

Use timeouts, follow Retry-After on HTTP 429, and honor cache headers. Start routine synchronization passes no more than once per hour; cursor pages can be fetched sequentially within a pass. checkedAt is response time, not guaranteed data-refresh time. Inspect MCP tool schemas separately; REST parameters and new lookups do not establish matching MCP tools.

