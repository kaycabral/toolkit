---
'@cbrl/design': minor
---

`Dropzone` gains `inputLabel` (accessible name of the hidden input, for pages with several zones). `GroupedListItem` gains `render` to draw the row as the app's own link (keeps link semantics). Note for apps that pre-bundle `@cbrl/design` in Vitest: since 0.29 (`react-resizable-panels`), add `react/jsx-runtime` to the optimizer include.
