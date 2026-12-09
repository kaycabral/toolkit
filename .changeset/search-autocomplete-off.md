---
'@cbrl/design': patch
---

`SearchInput` (and so `ToolbarSearch`) sets `autoComplete="off"`: the browser no longer suggests past searches over a list filter. Callers can still pass `autoComplete`.
