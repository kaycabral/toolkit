# @cbrl/next

## 0.9.0

### Minor Changes

- [#361](https://github.com/kaycabral/toolkit/pull/361) [`20e1488`](https://github.com/kaycabral/toolkit/commit/20e1488aaa5644438a37cb03599cdf998c1a3681) Thanks [@kaycabral](https://github.com/kaycabral)! - `WebAnalytics` takes the `utm_*` tags off the address bar once the origin of the visit is stored, so a copied or bookmarked link does not credit it again. `cleanUrlOn` limits it to some landing pages.

## 0.8.0

### Minor Changes

- [#358](https://github.com/kaycabral/toolkit/pull/358) [`e57d36b`](https://github.com/kaycabral/toolkit/commit/e57d36b409c270893d41a838b4c1a71fe51aaecf) Thanks [@kaycabral](https://github.com/kaycabral)! - `WebAnalytics` reports where a visit came from: one `arrival` custom event per tab with the channel (AI assistant, search, social, referral, campaign), source, medium and campaign, without cookies and with the URL still redacted. `@cbrl/next/attribution` exposes `currentArrival`, `classifyArrival` and `parseArrival` so an app can keep the origin of a sign-up.

## 0.7.0

### Minor Changes

- [#317](https://github.com/kaycabral/toolkit/pull/317) [`02de32a`](https://github.com/kaycabral/toolkit/commit/02de32ad877a309785ec3760303847a41d64aacf) Thanks [@kaycabral](https://github.com/kaycabral)! - New-version toast, shared by every app: `NewVersionNotice` (`@cbrl/design`) tells that a newer build was deployed while the page was open and offers to reload it, asking `versionRoute` (`@cbrl/next/server`) which build is being served.

### Patch Changes

- Updated dependencies [[`02de32a`](https://github.com/kaycabral/toolkit/commit/02de32ad877a309785ec3760303847a41d64aacf)]:
  - @cbrl/design@0.67.0

## 0.6.1

### Patch Changes

- [#253](https://github.com/kaycabral/toolkit/pull/253) [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976) Thanks [@kaycabral](https://github.com/kaycabral)! - securityHeaders: drop `interest-cohort` from Permissions-Policy (FLoC is gone; Chrome logs "Unrecognized feature").
- Updated dependencies [[`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976), [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976), [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976)]:
  - @cbrl/design@0.55.0

## 0.6.0

### Minor Changes

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - pages: `NotFoundPage`, `ErrorPage` and `GlobalError` drop the bordered card and use the same open layout as the DS `EmptyState`; the secondary link is a ghost button.

### Patch Changes

- Updated dependencies [[`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8), [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8)]:
  - @cbrl/design@0.54.0

## 0.5.2

### Patch Changes

- [#137](https://github.com/kaycabral/toolkit/pull/137) [`38e6a8f`](https://github.com/kaycabral/toolkit/commit/38e6a8f9f765f0fa4258209a156d7d2cb63d4db7) Thanks [@kaycabral](https://github.com/kaycabral)! - `readBackend` imports `unstable_rethrow` from `next/navigation` (no extension), so Next resolves its server build: `next/navigation.js` pulled the client router context and broke `next build` of apps whose route handlers use `@cbrl/next/server`.

## 0.5.1

### Patch Changes

- [#136](https://github.com/kaycabral/toolkit/pull/136) [`d07a42c`](https://github.com/kaycabral/toolkit/commit/d07a42c08dcbb2f6c6810ec8be1b40282d9f1ba1) Thanks [@kaycabral](https://github.com/kaycabral)! - `readBackend` rethrows Next.js control flow instead of logging it as an unavailable backend: `redirect()`/`notFound()` inside the read, and the rejection of `connection()`/`cookies()` when a prerender or partial prefetch stops at them.

## 0.5.0

### Minor Changes

- [#87](https://github.com/kaycabral/toolkit/pull/87) [`4db2df7`](https://github.com/kaycabral/toolkit/commit/4db2df74c84949816a4ee4a99d2f41970ea15fe2) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `@cbrl/next/analytics` with `WebAnalytics`: Vercel Web Analytics whose URLs drop query string and fragment and redact private ids of the listed routes, plus an optional extra `beforeSend` hook. `@vercel/analytics` is an optional peer.

## 0.4.0

### Minor Changes

- [#85](https://github.com/kaycabral/toolkit/pull/85) [`27a568f`](https://github.com/kaycabral/toolkit/commit/27a568f0747eaf4a1ba7460092626f685ea27526) Thanks [@kaycabral](https://github.com/kaycabral)! - `ErrorPage` and `GlobalError` accept `retryLabel`, so every string on the pages is overridable (pt-BR default "Tentar de novo").

## 0.3.0

### Minor Changes

- [#81](https://github.com/kaycabral/toolkit/pull/81) [`46f8aa9`](https://github.com/kaycabral/toolkit/commit/46f8aa967268a27c16911220c4365cb1b90d7f0d) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `@cbrl/next/pages` (client-safe): `ErrorPage`, `NotFoundPage` and `GlobalError` screens built on `@cbrl/design`, with pt-BR default copy. `@cbrl/design`, `lucide-react` and `react` are optional peers needed only by this entry.

### Patch Changes

- Updated dependencies [[`46f8aa9`](https://github.com/kaycabral/toolkit/commit/46f8aa967268a27c16911220c4365cb1b90d7f0d)]:
  - @cbrl/design@0.7.0

## 0.2.0

### Minor Changes

- [#58](https://github.com/kaycabral/toolkit/pull/58) [`5d308cd`](https://github.com/kaycabral/toolkit/commit/5d308cd16f83243ced011ea809e01198bead4682) Thanks [@kaycabral](https://github.com/kaycabral)! - `readBackend(read, { label, timeoutMs?, logger? })` in `@cbrl/next/server`: runs a server-side backend read with a timeout and returns `{ ok: true, data } | { ok: false }`, logging failures with `@cbrl/log`, so an unavailable backend degrades the page instead of crashing it. Adds `@cbrl/log` as a dependency.

## 0.1.1

### Patch Changes

- [#32](https://github.com/kaycabral/toolkit/pull/32) [`8e03526`](https://github.com/kaycabral/toolkit/commit/8e035260203930872be672d9c04a5eca07d3b5c0) Thanks [@kaycabral](https://github.com/kaycabral)! - Import `next/server.js` and `next/headers.js` with their file extension. `next` ships no `exports` map, so plain Node ESM (for example Vitest running the app's tests) could not resolve the bare `next/server` / `next/headers` specifiers inside these packages, and consumers had to inline `@cbrl/*` through `server.deps.inline`. That workaround is no longer needed.

## 0.1.0

### Minor Changes

- [#14](https://github.com/kaycabral/toolkit/pull/14) [`ec54ad7`](https://github.com/kaycabral/toolkit/commit/ec54ad7f87278e15a6c15002895ba956077bb66c) Thanks [@kaycabral](https://github.com/kaycabral)! - New package for Next.js 16 apps. `@cbrl/next/config` builds the shared CSP baseline (`cspDirectives`, `buildCsp`), the security header set with real CSP reporting (`securityHeaders`, `withSecurityHeaders` adds `report-uri`, `report-to` and `Reporting-Endpoints` when given a `reportPath`, and drops `X-Powered-By`), the build commit SHA (`commitSha`) and dev origins (`devOrigins`). `@cbrl/next/server` adds Route Handler factories: `healthRoute` (uncached commit + database check, 200/503) and `cspReportRoute` (accepts `application/csp-report` and `application/reports+json`, caps the body, strips query strings and fragments from reported URIs). The root entry exports the isomorphic `safeNext`/`isSafeInternalPath` open-redirect guards.
