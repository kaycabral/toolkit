---
'@cbrl/design': minor
---

`List`: `isFiltered` now also covers filters rendered outside the List (e.g. a `PageHeader` toolbar) — with no List toolbar it still shows `filteredEmpty` and keeps the `header`, instead of the create-first `empty`.
