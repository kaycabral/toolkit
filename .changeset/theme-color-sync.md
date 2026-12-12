---
'@cbrl/design': patch
---

ThemeProvider keeps the `theme-color` metas (phone status bar) on the theme picked in the app, not only the system one: iOS no longer keeps the old color until the app reopens.
