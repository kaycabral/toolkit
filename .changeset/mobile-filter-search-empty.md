---
'@cbrl/design': minor
---

Phone consistency: an active `AppBarButton` (filter applied) takes the interactive blue instead of a dot, like the desktop filter button; a `PageHeader` without tabs draws no toolbar row on phones, so a lone filter (moved to the app bar) leaves no extra gap; the `PageToolbar` end side fills the row so a search field spans the screen; empty states center vertically in the rest of the screen (`AppShell` scroller, `Main`, `List` stretch on phones); an `EmptyState` action becomes the floating pill on phones, hidden when the page already floats its own create action.
