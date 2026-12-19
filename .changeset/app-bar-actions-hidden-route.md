---
'@cbrl/design': patch
---

`AppBarActions` leaves the phone app bar while React keeps its route hidden (`<Activity>`), so navigating to a page without actions (an empty state) no longer leaves a blank pill. Reverts the CSS-only attempt of 0.66.0, whose class Tailwind could not pick up.
