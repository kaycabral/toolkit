---
'@cbrl/design': minor
---

Pieces the apps were rebuilding by hand: `FilterMenu` (the Claude-style filter menu — phone app-bar button with an active dot, desktop "Filtros" button, drill-in choices with group headings, a period filter with presets and a custom range dialog, "Limpar filtros"); `StatCard` (dashboard metric with a toned trend); `ListSkeleton` (the list loading rows for a server `loading.tsx`); `AppBarButton` `indicator`; `PageHeader` `primaryAction.disabled`/`disabledReason`, and an actions-only header that portals everything to the app bar no longer leaves an empty row on phones; `ListItemMedia` fills with an image child; the list row badge hides on phones (say the status in the description there).
