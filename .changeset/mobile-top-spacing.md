---
'@cbrl/design': patch
---

Phone chrome never touches the top edge: `--safe-top` = max(safe-area inset, 0.5rem), so in a browser without status bar the header keeps the spacing step; on iOS with a status bar nothing changes.
