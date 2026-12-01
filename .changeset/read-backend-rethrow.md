---
'@cbrl/next': patch
---

`readBackend` rethrows Next.js control flow instead of logging it as an unavailable backend: `redirect()`/`notFound()` inside the read, and the rejection of `connection()`/`cookies()` when a prerender or partial prefetch stops at them.
