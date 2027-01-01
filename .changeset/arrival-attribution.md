---
'@cbrl/next': minor
---

`WebAnalytics` reports where a visit came from: one `arrival` custom event per tab with the channel (AI assistant, search, social, referral, campaign), source, medium and campaign, without cookies and with the URL still redacted. `@cbrl/next/attribution` exposes `currentArrival`, `classifyArrival` and `parseArrival` so an app can keep the origin of a sign-up.
