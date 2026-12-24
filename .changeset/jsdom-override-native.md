---
'@cbrl/testing': patch
---

`installJsdomPolyfills` now always replaces jsdom's native `matchMedia` (width queries follow `innerWidth`) and pointer capture (no-op), which jsdom 31.3 ships but which broke layout and drag tests.
