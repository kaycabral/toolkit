---
'@cbrl/next': patch
---

`readBackend` imports `unstable_rethrow` from `next/navigation` (no extension), so Next resolves its server build: `next/navigation.js` pulled the client router context and broke `next build` of apps whose route handlers use `@cbrl/next/server`.
