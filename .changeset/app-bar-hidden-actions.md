---
'@cbrl/design': minor
---

The phone app bar's action pill hides when it holds only actions of a route React keeps hidden (`<Activity>`), so a page with no actions no longer shows a blank pill. `PageHeaderSkeleton` no longer draws a placeholder for the create action: `action` and `actionWidth` are deprecated and ignored.
