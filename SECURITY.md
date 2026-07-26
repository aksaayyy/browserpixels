# Security & edge-traffic notes

This site is a static Astro build deployed via **Cloudflare Workers Static
Assets** (`wrangler.toml`, `npx wrangler deploy`). It has no server, no
database, and no user input — so the security surface is almost entirely
about **filtering noise traffic at the Cloudflare edge** rather than
hardening application code.

## Background: the 4xx / scanner-traffic problem

Cloudflare edge analytics showed **41% of requests returning 4xx**. The
reality is that this site is a static converter tool; very few real paths
404. The bulk of those 4xx responses come from **automated scanner
traffic** probing paths that only exist on other kinds of sites:

- `/.env`, `/.git/config`, `/.aws/credentials`, `/.ssh/*` — secret/config theft
- `/wp-admin/`, `/wp-login.php`, `/wp-config.php`, `/xmlrpc.php` — WordPress exploits
- `/cgi-bin/`, `/vendor/`, `/node_modules/` — legacy / dependency exposure

Against this Astro site every one of those is a 404. They are **non-cacheable
soft-404s**, and at volume they do two things: inflate the 4xx rate, and
*dilute the cache-hit rate* (the cacheable `/_astro/*` and HTML requests get
out-counted by uncacheable 404s).

## What lives in the repo (and what its limits are)

- **`public/robots.txt`** — `Disallow` entries for the same probe paths.
  - ⚠️ **`robots.txt` is hygiene for honest crawlers, not enforcement.**
    Malicious scanners ignore it. It stops *legitimate* bots from generating
    404s against these paths, but it does not stop the attackers themselves.
- **`src/pages/404.astro` → `dist/404.html`** — a branded, cacheable 404 page,
  served by `wrangler.toml`'s `not_found_handling = "404-page"`. This improves
  UX and lets the occasional real 404 be edge-cached, but it does not reduce
  the *count* of scanner 404s.
- **`public/sitemap.xml`** — alias of the generated `sitemap-index.xml` so
  bots probing `/sitemap.xml` get a 200 instead of a 404.

## Enforcement: the WAF custom rule (configure in the Cloudflare dashboard)

WAF rules live in your Cloudflare zone, not in this repo (Workers Static
Assets deploys no Worker code that could intercept these). Configure this in
**Security → WAF → Custom rules**:

- **Rule name:** `block known scanner probe paths`
- **Action:** `Block` (returns **403**). A 403 here is served as a static
  Cloudflare response and is **cacheable and fast**, which both removes these
  requests from the soft-404 count *and* stops them diluting the cache-hit
  rate. (Prefer `Block` over `Managed Challenge` for pure probe paths — there
  is no human to challenge.)
- **Expression:**

  ```
  (
    http.request.uri.path in {
      "/.env", "/.git/config", "/wp-admin/", "/wp-login.php",
      "/xmlrpc.php", "/wp-config.php", "/.aws/credentials", "/cgi-bin/"
    }
  )
  or (starts_with(http.request.uri.path, "/.git/"))
  or (starts_with(http.request.uri.path, "/wp-admin"))
  or (starts_with(http.request.uri.path, "/vendor/"))
  or (starts_with(http.request.uri.path, "/node_modules/"))
  ```

### Optional second rule (use carefully)

A separate, narrowly-scoped **Managed Challenge** rule for tool-style
User-Agents (`curl`, `python-requests`, `scrapy`, `httpx`, etc.) can cut
additional automated load. Keep it on a **separate** rule and scope it
tightly, because challenging `curl` wholesale would also challenge legitimate
HTTP-based health checks and monitors.

```
(http.user_agent contains "curl") or (http.user_agent contains "python-requests") or (http.user_agent contains "scrapy") or (http.user_agent contains "httpx")
```

Action: `Managed Challenge`. Do NOT combine this with the probe-path Block
rule above — keep them separate so you can disable the UA rule independently
if it causes false positives.

## Measured again: 2026-07-26

A fresh 30-day Cloudflare traffic report says the problem got worse, not
better, because the WAF rule above was never actually applied:

| Metric | Value |
| --- | --- |
| Total requests | 14.9k |
| Total visits | 1.3k |
| **4xx responses** | **9.82k — 66% of all requests** (was 41%) |
| Cache hit rate | 54.3% |

The scanner signature is unmistakable in the same report: `curl/8.7.1` (1.27k
requests), a literal `TLM-Audit-Scanner/1.0`, 1.22k requests with an empty
user-agent, `/xmlrpc.php` in the top paths, individual IPs making 200–466
requests each, and probe hostnames like `browserpixels.com:8443`,
`browserpixels.com:8080`, `webmail.…`, `mail.…` and `secure.…`.

Two things that report also settles:

- **Googlebot is not being blocked.** It made ~304 requests and AppleBot ~379,
  so crawling is healthy. Whatever else the noise costs, it is not costing
  indexation.
- **Real traffic is a small fraction of the graph.** 1.3k visits against 14.9k
  requests means any conclusion drawn from raw request counts is mostly a
  conclusion about bots.

## Correction: `_headers` and `_redirects` ARE supported

An earlier version of this document stated that Workers Static Assets does not
honor a `public/_headers` file and that cache headers would require an edge
Worker with `run_worker_first`. **That is no longer true**, and it was blocking
two cheap fixes on a false premise:

- **`public/_headers`** is parsed natively by Workers with static assets — up to
  100 rules, 2,000 characters per line. Setting
  `Cache-Control: public, max-age=31536000, immutable` on `/_astro/*` is a text
  file, not a Worker.
- **`public/_redirects`** is likewise supported — up to 2,000 static and 100
  dynamic rules, with splat and placeholder support. So consolidating or moving
  a URL is possible without a Worker, should the never-redirect policy in
  `src/registries/urls.data.ts` ever need an exception.

The caveat in both cases: these apply to *static asset* responses only, and are
bypassed for anything served by Worker code.

## What is intentionally NOT done yet

- **The WAF custom rule above.** Still a manual dashboard step, still unapplied,
  and now demonstrably the largest single distortion in the site's analytics.
- **Cache headers on `/_astro/*` and HTML.** Now known to be a `public/_headers`
  file rather than a Worker. Worth doing after the WAF rule, so the cache-hit
  rate can be measured against real traffic rather than against a denominator
  inflated by uncacheable scanner 404s.
