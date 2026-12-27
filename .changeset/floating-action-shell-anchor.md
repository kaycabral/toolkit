---
'@cbrl/design': patch
---

`FloatingAction` leaves the document while React keeps its route hidden (`<Activity>`), so an `EmptyState` reached from a page with a create action no longer loses its own pill on phones. Inside `AppShell` the pill is now anchored to the shell, out of the scroller, and the `InstallApp` banner sits above it instead of covering it.
