![API](https://img.shields.io/badge/API-2.4.1-blue)
![MCP](https://img.shields.io/badge/MCP-supported-green)
![RSS](https://img.shields.io/badge/RSS-available-orange)

# Jobicy API, MCP & RSS Feeds

Add current remote jobs to applications, websites, AI agents, newsletters, research tools, internal dashboards, and automated workflows.

- Public REST access without an API key or account
- Up to 100 jobs per page, with cursor pagination through the seven-day feed
- Filters for location, category, keywords, experience level, employment type, and employer
- Newest, keyword-match, and title ordering
- Full single-job lookup independent of the feed's publication window
- Scheduled expiry dates and free batch status checks for up to 100 stored IDs
- Optional Commercial access with original application URLs
- MCP, RSS, an embeddable widget, and a WordPress plugin

Full documentation and live API playground: [jobicy.com/jobs-rss-feed](https://jobicy.com/jobs-rss-feed).

## Working integration examples

Explore [Jobicy API Examples](https://github.com/Jobicy/jobicy-api-examples) for complete integrations including Node.js, Python, Next.js, Telegram, Discord, Slack, WordPress, n8n, Zapier, Make, and AI agents using MCP.

This repository contains small runnable examples in [`examples/`](./examples/). Use Node.js 18+, Python 3 with `requests` (`python -m pip install requests`), PHP 8 with HTTPS streams enabled, or Bash with cURL. Ordinary examples use public access and never attach a commercial key automatically.

## Quick Start

Get up to 100 recent remote jobs:

```bash
curl --fail-with-body --max-time 30 'https://jobicy.com/api/jobs?count=100'
```

Find senior, full-time Python roles:

```bash
curl --fail-with-body --max-time 30 --get 'https://jobicy.com/api/jobs' \
  --data-urlencode 'count=10' \
  --data-urlencode 'level=senior' \
  --data-urlencode 'type=full-time' \
  --data-urlencode 'tag=python' \
  --data-urlencode 'order=match'
```

Run a feed example:

```bash
node examples/javascript.js
python examples/python.py
php examples/php.php
bash examples/curl.sh
```

## Contents

- [Remote Jobs API](#remote-jobs-api)
  - [Endpoint](#endpoint)
  - [OpenAPI Specification](#openapi-specification)
  - [Query Parameters](#query-parameters)
  - [Experience Levels and Employment Types](#experience-levels-and-employment-types)
  - [Ordering](#ordering)
  - [Cursor Pagination](#cursor-pagination)
  - [Single Job Lookup](#single-job-lookup)
  - [Batch Status Check](#batch-status-check)
  - [Taxonomies](#taxonomies)
  - [Response Fields](#response-fields)
  - [Commercial Access](#commercial-access)
  - [Errors and Production Recommendations](#errors-and-production-recommendations)
- [MCP Server for AI Agents](#mcp-server-for-ai-agents)
- [RSS Feed](#rss-feed)
- [Embeddable Widget](#embeddable-widget)
- [WordPress Plugin](#wordpress-plugin)
- [IFTTT Applets](#ifttt-applets)
- [Fair Use](#fair-use)
- [License](#license)

## Remote Jobs API

The feed returns matching remote listings published within a seven-day window, with a three-hour publication delay. Cursor pagination retrieves additional pages within that window. A vacancy leaving the feed can still be open: use single-job lookup or batch status checks for stored listings.

### Endpoint

```http
GET https://jobicy.com/api/jobs
```

Public access needs no key. The legacy `/api/v2/remote-jobs` endpoint supports the same REST parameters and status lookup; use `/api/jobs` for new integrations.

### OpenAPI Specification

The OpenAPI 3.1 contract describes public and Commercial requests, all filters and fixed enums, sorting, cursors, single-job lookup, batch status, taxonomies, response schemas, and errors:

- [Hosted JSON](https://jobicy.com/api/openapi.json) and [hosted YAML](https://jobicy.com/api/openapi.yaml)
- Repository copies: [`openapi.json`](./openapi.json) and [`openapi.yaml`](./openapi.yaml)

Import either format into Postman, Swagger UI, or compatible client-generation tools. REST parameters documented here do not automatically imply equivalent MCP tools or RSS parameters.

### Query Parameters

| Parameter | Description |
| --- | --- |
| `count` | Maximum jobs per feed page: 1–100, default 100. Integer values are clamped to this range; non-integers return 400. |
| `cursor` | Opaque `nextCursor` from the previous response. Keep all effective filters and `order` unchanged. Valid for 24 hours from the first request. |
| `geo` | One or more location slugs, such as `usa,canada,europe`. Discover them with `get=locations`. |
| `industry` | One or more category slugs, such as `engineering,data-science`. Discover them with `get=industries`. |
| `tag` | Keyword query, 2–140 characters after normalization. Comma-separated alternatives use OR; each alternative needs at least 2 characters. Words within an alternative use AND; double quotes group a phrase. |
| `level` | Up to 10 comma-separated values from the fixed experience-level list below. Exact slug matching. |
| `type` | Up to 10 comma-separated values from the fixed employment-type list below. Exact slug matching. |
| `employer` | Up to 10 comma-separated canonical `companySlug` values returned by jobs. Use returned slugs rather than guessing from company names. |
| `order` | `newest` (default), `match`, `title-az`, or `title-za`. `match` requires `tag`. |
| `get` | Return a dictionary: `locations`, `industries`, `levels`, or `types`. Cannot be combined with `cursor` or `jobId`. |
| `jobId` | One positive Jobicy ID, up to `9007199254740991`. Retrieve a full active vacancy. Cannot be combined with `count`, `get`, `cursor`, or feed filters. |

Alternatives within a filter use OR; different filters use AND. Empty optional filters and unknown parameter names are ignored. Recognized parameters must have scalar string values in the HTTP query; array syntax such as `level[]=senior` returns 400. Slug case and surrounding whitespace are normalized. A well-formed unknown employer returns an empty result.

A country filter also includes matching unrestricted listings. `geo=anywhere` selects worldwide eligibility, including listings without a region restriction. Compatibility aliases remain accepted, including `development` → `engineering`, `analytics` → `data-science`, `support` → `supporting`, `eu` → `europe`, and `uae` → `united-arab-emirates`.

```text
https://jobicy.com/api/jobs?level=junior,midweight&type=contract,part-time
https://jobicy.com/api/jobs?geo=usa,canada&industry=engineering&tag=python,react
https://jobicy.com/api/jobs?employer=COMPANY_SLUG_FROM_A_JOB
```

### Experience Levels and Employment Types

The exact supported slugs are:

| Filter | Allowed values |
| --- | --- |
| `level` | `director`, `entry-level`, `junior`, `midweight`, `senior` |
| `type` | `contract`, `full-time`, `internship`, `part-time` |

`internship` is an employment type, not an experience level. `type=internship` is valid; `level=internship` returns 400. Unsupported values reject the entire filter, including mixed lists such as `level=senior,internship`. Filters do not automatically match descendant taxonomy terms.

`get=levels` and `get=types` return supported terms present in Jobicy's taxonomies, with their IDs, display names, and canonical slugs. `jobLevelSlugs` and `jobTypeSlugs` contain only supported slugs. Unsupported legacy labels are omitted without hiding the vacancy; `jobLevel` is `Any` when no supported level is assigned.

### Ordering

| `order` | Behavior |
| --- | --- |
| `newest` | Publication time in UTC, newest first. |
| `match` | Keyword relevance; requires `tag`. Each positive term scores once per matching field: title 4, excerpt 2, description 1. |
| `title-az` | First 160 lower-case title characters, ascending binary order. |
| `title-za` | First 160 lower-case title characters, descending binary order. |

All orders use descending job ID as the final tie-breaker. Salary sorting is not supported. A job edited during a title or keyword traversal can move in the ordering; deduplicate stored results by `id`.

### Cursor Pagination

1. Start without `cursor`, with your chosen filters and `order`.
2. Pass the response's exact `nextCursor` back as `cursor`, URL-encoded.
3. Stop when `nextCursor` is `null` and `hasMore` is `false`.

Both publication boundaries are fixed when the traversal starts. The cursor expires 24 hours after the first request; later pages do not renew it. Keep `geo`, `industry`, `tag`, `level`, `type`, `employer`, and `order` unchanged. `count` may change within its accepted range. A modified/expired cursor or mismatched filters/order returns 400; start a new traversal without a cursor.

```javascript
const params = new URLSearchParams({ count: "100", level: "senior", type: "full-time" });
const seen = new Set();
let nextCursor = null;

do {
  if (nextCursor) params.set("cursor", nextCursor);
  const response = await fetch(`https://jobicy.com/api/jobs?${params}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }
  for (const job of data.jobs) {
    if (!seen.has(job.id)) {
      seen.add(job.id);
      console.log(job);
    }
  }
  nextCursor = data.nextCursor;
} while (nextCursor);
```

Cursors are not API keys. For Commercial access, send your Bearer key on every page. Dictionary requests, single-job lookup, and batch status checks do not use cursors.

### Single Job Lookup

Use an ID returned by the feed. The ID below is illustrative:

```http
GET https://jobicy.com/api/jobs?jobId=123456
```

| HTTP status | Meaning |
| --- | --- |
| 200 | Active vacancy; the usual response envelope contains exactly one complete object in `jobs`, `jobCount: 1`, `hasMore: false`, and `nextCursor: null`. |
| 410 | Closed, filled, or expired vacancy. |
| 404 | Unknown or not publicly available, including hidden, draft, or password-protected jobs. |

This GET-only lookup bypasses the seven-day feed window and three-hour publication delay. Send only `jobId`, optionally with Commercial authorization. Combining it with feed parameters returns 400. Errors use `success: false` and `error`.

Runnable examples (replace the placeholder with a real ID):

```bash
node examples/job.js 123456
python examples/job.py 123456
php examples/job.php 123456
bash examples/job.sh 123456
```

### Batch Status Check

Check stored IDs without downloading descriptions:

```http
GET https://jobicy.com/api/jobs/status?ids=123456,123457,123458
```

Illustrative response:

```json
{
  "apiVersion": "2.4.1",
  "checkedAt": "2026-11-30T19:00:00+00:00",
  "count": 3,
  "jobs": [
    {"id": 123456, "status": "active"},
    {"id": 123457, "status": "closed"},
    {"id": 123458, "status": "unknown"}
  ],
  "statusCode": 200,
  "success": true
}
```

- `active`: publicly available and open; `closed`: expired, filled, or past expiry; `unknown`: missing or not publicly available. `unknown` is not confirmation of closure.
- Send 1–100 comma-separated positive IDs, no greater than `9007199254740991`, without signs or leading zeros. The limit counts supplied IDs before deduplication; distinct IDs are returned in first-occurrence order.
- Missing/malformed IDs return 400. Unknown parameter names are ignored; recognized array-form parameters are invalid. Only GET is supported; other methods return 405. An all-unknown result still returns 200.
- Status reflects Jobicy's records, not a live request to an employer's ATS. `checkedAt` is response-generation time, not proof of a data refresh at that instant. Underlying public data is normally refreshed approximately every 10 minutes; honor response cache headers.
- Status checks bypass the feed's publication window and cost zero. An optional Bearer key is validated normally and adds `total_request_cost: 0`; it does not mark jobs purchased. Authorized responses are private and no-store.

```bash
node examples/status.js 123456,123457
python examples/status.py 123456,123457
php examples/status.php 123456,123457
bash examples/status.sh 123456,123457
```

These REST lookups do not imply equivalent MCP tools.

### Taxonomies

```text
https://jobicy.com/api/jobs?get=locations
https://jobicy.com/api/jobs?get=industries
https://jobicy.com/api/jobs?get=levels
https://jobicy.com/api/jobs?get=types
```

Use `geoSlug`, `industrySlug`, `levelSlug`, and `typeSlug` for filtering. Level records contain `levelID/levelName/levelSlug`; type records contain `typeID/typeName/typeSlug`. Location and category coverage can change; level/type values are restricted to the fixed lists above. For employers, use `companySlug` returned by jobs.

Deprecated category aliases remain accepted, including `dev` → `engineering`, `e-commerce` → `management`, `video-audio-production` → `design-multimedia`, `translation-localization` → `copywriting`, and `smm` → `marketing`.

### Response Fields

| Response field | Description |
| --- | --- |
| `jobs` | Listings on this page. An empty array is a successful result. |
| `jobCount` | Returned count, not the total across all pages. |
| `nextCursor` / `hasMore` | Continuation token or null, and whether a next page was available. |
| `lastUpdate` | Publication date of the first job in the selected order, or an empty string; not a modification watermark. |
| `appliedFilters` | Normalized effective filters, page size, and incoming cursor when supplied. |
| `apiVersion` | Implementation version. |
| `success` / `statusCode` | Successful responses contain `true` and `200`. Errors contain `success: false` and `error`. |

| Job field | Description |
| --- | --- |
| `id`, `jobSlug` | Stable numeric listing ID and ID-plus-URL-slug identifier. Deduplicate by `id`. |
| `url` | Jobicy URL for public requests; original application URL when available for Commercial access. |
| `jobTitle` | Title. |
| `companyName`, `companyLogo` | Company display name and logo URL; the logo can be `false`. |
| `companySlug` | Canonical company profile slug for `employer`, or null when no company is linked. Independent of the display name. |
| `jobIndustry` | Category display names. |
| `jobType`, `jobTypeSlugs` | Employment display values and canonical supported type slugs. |
| `jobGeo` | Human-readable eligibility, or `Anywhere` for no region restriction. |
| `jobLevel`, `jobLevelSlugs` | Supported level display values and canonical slugs; `Any` and an empty array when none is assigned. |
| `jobExcerpt`, `jobDescription` | Summary and full HTML description. Sanitize HTML before rendering. |
| `pubDate` | Publication date-time in ISO 8601 format. |
| `expiryDate` | Scheduled expiry as UTC ISO 8601, or null when no valid expiry is set. A listing can close earlier. |
| `salaryMin`, `salaryMax` | Optional salary bounds for `salaryPeriod`, in `salaryCurrency`. |
| `salaryCurrency`, `salaryPeriod` | Optional currency and pay interval; do not compare amounts across currencies or intervals without normalization. |
| `job_request_cost` | Commercial only: USD charged for this listing in this response. |

Illustrative final page:

```json
{
  "apiVersion": "2.4.1",
  "documentationUrl": "https://jobi.cy/apidocs",
  "jobCount": 1,
  "lastUpdate": "2026-11-30T12:00:00+00:00",
  "nextCursor": null,
  "hasMore": false,
  "appliedFilters": {"count": 100, "level": "senior", "type": "full-time"},
  "jobs": [{
    "id": 123456,
    "url": "https://jobicy.com/jobs/example-role",
    "jobSlug": "123456-example-role",
    "jobTitle": "Senior Product Designer",
    "companyName": "Example Company",
    "companySlug": "example-company",
    "companyLogo": false,
    "jobIndustry": ["Creative & Design"],
    "jobType": ["Full-Time"],
    "jobTypeSlugs": ["full-time"],
    "jobGeo": "Anywhere",
    "jobLevel": "Senior",
    "jobLevelSlugs": ["senior"],
    "jobExcerpt": "A short summary of the role.",
    "jobDescription": "<p>Complete HTML job description</p>",
    "pubDate": "2026-11-30T12:00:00+00:00",
    "expiryDate": "2026-12-30T23:59:59+00:00"
  }],
  "statusCode": 200,
  "success": true
}
```

Use `expiryDate` to plan refreshes, and status lookup to detect early closure. Feed absence, an unknown status, and a request failure are not proof that a job closed.

### Commercial Access

Create a key at [jobicy.com/api-dashboard](https://jobicy.com/api-dashboard) and send it from your server:

```bash
curl --fail-with-body --max-time 30 'https://jobicy.com/api/jobs?count=10' \
  -H "Authorization: Bearer $JOBICY_API_KEY"
```

Keep keys out of client-side code, query strings, repositories, and logs. Commercial GET requests can debit the API wallet: a job with an original application URL costs **USD 0.010 once per API key**. Feed retrievals and `jobId` lookup share purchase history across the unified and legacy endpoints. Repeat retrievals and jobs without a direct application URL cost zero. The response adds per-job `job_request_cost` and top-level `total_request_cost`.

The `url` field contains the original application URL when available. Commercial access does not require attribution. Batch status and taxonomy lookups cost zero; key/account/IP restrictions still apply. Authorized responses are private and no-store.

### Errors and Production Recommendations

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid recognized parameter, unsupported level/type/order, invalid ID, or invalid/expired/mismatched cursor. |
| 401 / 403 | Invalid authorization or restricted access. |
| 402 | Commercial payment or budget requirement; inspect the error. |
| 404 / 410 | Single-job lookup: unavailable/unknown or closed. |
| 405 | Use GET for single-job and batch status lookup. |
| 429 | Rate limit or temporary commercial protection; follow `Retry-After` when supplied. |
| 500 / 503 | Service temporarily unavailable; retry with backoff. |

Check status and Content-Type before parsing JSON: nginx or Cloudflare can produce a different error format. Use timeouts, cache public responses according to their headers, and back off on 429/temporary failures. The Jobs API quota is shared across its endpoints; the documented limit is 30 requests per second per IP with a limited burst allowance.

Start automated synchronization passes no more than once per hour; sequential cursor requests within a pass are allowed. Keep passes away from minute 00. Preserve public source attribution and returned URLs, sanitize HTML, deduplicate by ID, and keep confirmed closure separate from unknown status or network failures.

## MCP Server for AI Agents

The public Jobicy MCP server allows compatible AI assistants, autonomous agents, IDEs, and other MCP clients to discover valid filters and retrieve current remote job listings as structured tool results.

The recommended agent behavior is to discover valid taxonomy values first and then call `get_jobs` with only the filters required by the user.

### MCP Endpoints

Primary endpoint:

```text
https://jobicy.com/mcp
```

Discovery document:

```text
https://jobicy.com/.well-known/mcp.json
```

Legacy SSE endpoint:

```text
https://jobicy.com/mcp/sse
```

Use the primary endpoint for new integrations. The legacy SSE endpoint is provided for older clients that do not support the primary remote MCP transport.

### MCP Configuration

Many MCP clients accept a configuration similar to the following:

```json
{
  "mcpServers": {
    "jobicy-jobs": {
      "url": "https://jobicy.com/mcp"
    }
  }
}
```

The exact configuration location and property names can vary by client. Authentication credentials are not required for the public Jobicy MCP endpoint.

### Available MCP Tools

#### `get_jobs`

Returns current remote job listings.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `count` | number | No | Number of listings to return. Range: `1–200`; default: `200`. |
| `geo` | string | No | Geographic region slug, such as `europe`, `usa`, `apac`, or `anywhere`. |
| `industry` | string | No | Job category slug, such as `engineering`, `marketing`, or `seo`. |
| `tag` | string | No | Keyword search across available job content. |

#### `get_taxonomies`

Returns current location or category values that can be used with `get_jobs`.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `type` | string | Yes | Must be either `locations` or `industries`. |

### Recommended Agent Workflow

1. Interpret the user's requested role, skills, and geographic eligibility.
2. Call `get_taxonomies` with `type: "industries"` when an industry filter is needed.
3. Call `get_taxonomies` with `type: "locations"` when a geographic filter is needed.
4. Select exact returned slugs instead of inventing or guessing filter values.
5. Call `get_jobs` with the smallest useful `count` and only the required filters.
6. Present the job title, company, eligibility, employment type, salary when available, and canonical Jobicy URL.
7. If no jobs match, explain which filters were used and ask before broadening or removing a material constraint.

### Example Tool Calls

MCP clients display and transmit tool calls differently. The following examples show the intended tool names and arguments.

Discover valid industries:

```json
{
  "name": "get_taxonomies",
  "arguments": {
    "type": "industries"
  }
}
```

Discover valid locations:

```json
{
  "name": "get_taxonomies",
  "arguments": {
    "type": "locations"
  }
}
```

Find up to 10 Python engineering jobs available in Europe:

```json
{
  "name": "get_jobs",
  "arguments": {
    "count": 10,
    "geo": "europe",
    "industry": "engineering",
    "tag": "python"
  }
}
```

Find up to 5 SEO jobs without restricting the location:

```json
{
  "name": "get_jobs",
  "arguments": {
    "count": 5,
    "industry": "seo"
  }
}
```

### Example Prompt for an AI Agent

```text
Use the Jobicy MCP server to find up to 10 current remote Software Engineering jobs available to applicants in Europe that mention Python. Query the Jobicy taxonomy tools before applying filters. Return the title, company, location eligibility, employment type, salary when available, publication date, and canonical Jobicy link. Do not invent missing salary information or broaden the location restriction without asking me.
```

Recommended reusable agent instruction:

```text
When searching Jobicy, use get_taxonomies to discover valid location and industry slugs before calling get_jobs. Preserve the canonical Jobicy URL, distinguish missing values from confirmed values, sanitize HTML before rendering jobDescription, and state which filters were applied. If no results match, ask before removing a user constraint.
```

## RSS Feed

Jobicy provides a public RSS feed for readers, publishing workflows, and automation services that do not require a JSON integration.

### Feed URLs

Canonical feed for new integrations:

```text
https://jobicy.com/jobs/feed
```

Legacy feed retained for compatibility:

```text
https://jobicy.com/feed/job_feed
```

### RSS Parameters

The preferred RSS parameters match the REST API. Legacy parameter names remain supported.

| Preferred parameter | Legacy parameter | Description |
| --- | --- | --- |
| `industry` | `job_categories` | Category slug or comma-separated category slugs. |
| `type` | `job_types` | Employment type, such as `full-time`, `contract`, `internship`, or `part-time`. |
| `tag` | `search_keywords` | Keyword search. |
| `geo` | `search_region` | Geographic eligibility slug. |

Retrieve current category and location slugs from:

```text
https://jobicy.com/api/jobs?get=industries
https://jobicy.com/api/jobs?get=locations
```

Example using the preferred parameters:

```text
https://jobicy.com/jobs/feed?industry=supporting&type=full-time&geo=usa
```

Output: Full-time Customer Support & Success jobs available in the USA.

Automated polling must not run more frequently than once per hour; a few checks per day are normally sufficient.

## Embeddable Widget

Add a live remote jobs search interface to a website without building an API client.

```html
<div id="jobicy-widget"></div>
<script>
window.jobicyWidgetConfig = {
  query: "Developer",
  theme: "light",
  autoSearch: true,
  limit: 10
};
</script>
<script src="https://jobicy.com/api/prod/wg.js"></script>
```

### Widget Options

| Option | Type | Description |
| --- | --- | --- |
| `query` | string | Default search term. |
| `theme` | string | Widget color theme: `light` or `dark`. |
| `autoSearch` | boolean | Whether to search automatically on load. |
| `limit` | integer | Number of jobs to display. Range: `1–200`. |

## WordPress Plugin

Use the official [Jobicy WordPress plugin](https://wordpress.org/plugins/jobicy/) to display current remote jobs on a WordPress website.

```text
[jobicy_jobs]
```

## IFTTT Applets

Jobicy applets can automatically publish new remote jobs to:

- LinkedIn
- X
- Facebook
- Telegram
- Slack
- Discord
- WordPress

Browse available applets: [ifttt.com/job](https://ifttt.com/job)

## Fair Use

The Jobicy API, MCP server, and RSS feeds are designed for websites, applications, newsletters, research tools, AI products, job boards, internal applications, and other services that help users discover remote work opportunities.

1. You may use Jobicy listings in your own products and user experiences without requesting individual permission.
2. For public access, keep Jobicy as the original source and preserve the returned Jobicy URL. Commercial access uses the returned application URL when available and does not require attribution.
3. You may create your own interfaces, summaries, categories, search experiences, and additional context around listings.
4. Do not present Jobicy listings as your own original job postings; preserve attribution required for public access.
5. Cache responses where appropriate and do not start new automated polling or synchronization passes more frequently than once per hour. Cursor requests may be made sequentially to complete an API synchronization pass.
6. Do not use Jobicy data to create spam networks, misleading job databases, or services that negatively affect employers, candidates, or platform stability.
7. Excessive requests, intentional overloading, content misrepresentation, or abusive activity may result in restricted access.

Normal integrations do not require a separate agreement. Contact Jobicy for high-volume commercial partnerships or custom data arrangements.

## License

The code and examples in this repository are available under the [MIT License](LICENSE).

The MIT License applies to the repository code and examples. It does not transfer ownership of Jobicy job listings, employer content, logos, or other third-party data. Use of data returned by Jobicy services remains subject to the [Fair Use](#fair-use) rules above.

## Why Jobicy?

- Curated remote jobs
- Worldwide coverage
- Structured JSON
- MCP support for AI agents
- Filtered RSS feeds
- Free public access
- No API key required

